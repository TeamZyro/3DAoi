/* Aoi Kingdom — Guard troops, pet AI, defense firing AI, battle update
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ============================== GUARD TROOPS + DEFENSE-TEST AI ============================== */
function guardStats(kind){
  if(kind==="captain")return {hp:1900,dps:128,speed:2.6,range:1.4};
  if(kind==="skeleton")return {hp:300,dps:52,speed:3.05,range:1.05};
  if(kind==="bigSkeleton")return {hp:1250,dps:98,speed:2.6,range:1.05};
  if(kind==="queen"){var q=troopStats("hero");
    return {hp:Math.round(q.hp*0.62),dps:92,speed:2.5,range:4.3};}
  if(isHeroKind(kind)){
    var hs2=troopStats(kind);
    return {hp:Math.round(hs2.hp*0.62),dps:Math.round(hs2.dps*0.8),
      speed:hs2.speed,range:hs2.range};
  }
  if(isPetKind(kind)){
    var ps=troopStats(kind);
    return {hp:Math.round(ps.hp*0.8),dps:Math.round(ps.dps*0.85),
      speed:ps.speed,range:ps.range};
  }
  if(battle&&battle.guardSide==="player"){
    var t=troopStats(kind);
    return {hp:t.hp,dps:t.dps,speed:t.speed,range:t.range};
  }
  var base=TROOPS[kind];
  return {hp:base.hp,dps:base.dps,speed:base.speed,range:base.range};
}
function spawnGuard(kind,idx,atX,atZ){
  if(!battle.guardPosts){
    var camps=enemyBuildings.filter(function(b){return b.type==="camp";})
      .map(function(b){return buildingCenter(b);});
    var coreB=enemyBuildings.filter(function(b){return b.type==="core";})[0];
    var cc=coreB?buildingCenter(coreB):{x:0,z:0};
    battle.guardPosts={camps:camps,core:{x:cc.x,z:cc.z+2.6}};
  }
  var camps=battle.guardPosts.camps;
  var heroPostIdx=isHeroKind(kind)?HERO_ORDER.indexOf(kind):-1;
  var post=(atX!==undefined)?{x:atX,z:atZ}:
    kind==="queen"?{x:battle.guardPosts.core.x-2.7,z:battle.guardPosts.core.z-0.4}:
    heroPostIdx>=0?{x:battle.guardPosts.core.x+(heroPostIdx-2.5)*1.9,
      z:battle.guardPosts.core.z-0.4-(heroPostIdx%2)*1.4}:
    isPetKind(kind)?{x:battle.guardPosts.core.x+(idx%5-2)*1.7,
      z:battle.guardPosts.core.z+1.8}:
    (kind==="captain"||!camps.length)?battle.guardPosts.core:camps[idx%camps.length];
  var st=guardStats(kind),mul=battle.guardMul||1;
  if(battle.guardSide==="player"&&(S.guild.troops||[]).indexOf(kind)>=0)mul*=1.05;
  var mesh=troopMesh(kind==="captain"||kind==="queen"?"hero":kind);
  if(kind==="captain")mesh.scale.multiplyScalar(0.94);
  
  var x=post.x+(idx%3-1)*0.95,z=post.z+((idx+1)%3-1)*0.95;
  mesh.rotation.order="YXZ";mesh.position.set(x,0,z);
  worldGroup.add(mesh);
  var gFlyY=(TROOPS[kind]&&TROOPS[kind].flying)||isHeroKind(kind)&&HEROES[kind].flying||
    isPetKind(kind)&&PETS[kind].flying?
    (kind==="dragon"||kind==="duke"?4.6:kind==="healer"?3.75:kind==="prince"?3.9:3.8):0;
  var bar=makeBar(battle.guardSide==="player"?0x2ee6a8:0xff2b3a,
    isHeroKind(kind)||["captain","queen","golem","giant","paladin","titan","yeti"].indexOf(kind)>=0?1.15:0.75);
  bar.position.set(x,gFlyY?gFlyY+1.55:kind==="captain"||kind==="queen"||isHeroKind(kind)?2.3:kind==="golem"?2.35:1.95,z);
  worldGroup.add(bar);
  mesh.position.y=gFlyY;
  var g={kind:kind,side:"guard",mesh:mesh,bar:bar,
    hp:Math.round(st.hp*mul),maxHp:Math.round(st.hp*mul),
    dps:st.dps*mul,speed:st.speed,range:st.range,x:x,z:z,flyY:gFlyY,dead:false,frozenT:0,
    cool:0.35,retarget:0,target:null,path:null,pathI:0,planT:0,
    walkPh:Math.random()*6,ph:Math.random()*6,yaw:0,bank:0,atkT:0,
    rageT:0,slowT:0,slowFactor:1,hitFxT:0,post:{x:x,z:z},poisonT:0,poisonDps:0,poisonTick:0,spawnT:2.2,auraFxT:0};
  g.lodParts=[mesh.userData.hairBack,mesh.userData.cape]
    .filter(function(p){return !!p;});
  if(troopLodOn)g.lodParts.forEach(function(p){p.visible=false;});
  battle.guards.push(g);battle.guardsSpawned++;
  dustBurst(x,z,10,false);
  shockRing(x,z,battle.guardSide==="player"?0x2ee6a8:0xff2b3a,1.5);
  if(kind==="captain")showFloatText(x,2.9,z,"GUARD CAPTAIN!","#ff8a8a",24);
  if(kind==="queen")showFloatText(x,2.9,z,"QUEEN DEFENDS!","#ffd21c",24);
  if(kind==="warden")showFloatText(x,2.9,z,"WARDEN DEFENDS!","#5cf0b8",24);
  if(isHeroKind(kind)&&kind!=="warden")
    showFloatText(x,2.9+(gFlyY||0),z,HEROES[kind].short.toUpperCase()+" DEFENDS!",HEROES[kind].color,22);
  if(isPetKind(kind))
    showFloatText(x,2.2+(gFlyY||0),z,PETS[kind].icon+" "+PETS[kind].short.toUpperCase(),PETS[kind].color,18);
  return g;
}
function planGuardPath(g,tr){
  g.path=null;g.pathI=0;
  var occ=enemyOccupancy();
  var goal=nearestFreeTile(occ,Math.floor(tr.x+GRID/2),Math.floor(tr.z+GRID/2));
  var res=findTilePath(occ,g.x,g.z,
    function(gx,gz){return gx===goal.gx&&gz===goal.gz;},
    function(gx,gz){return Math.hypot(gx-goal.gx,gz-goal.gz);});
  if(res.tiles)g.path=pathWaypoints(occ,res.tiles,g.x,g.z,0.3);
}
function updateGuards(dt){
  if(!battle)return;
  var bd=(enemyCfg&&enemyCfg.bounds)||{x0:-13,x1:13,z0:-13,z1:13};
  if(!battle.guardSpawned&&battle.guardQueue.length){
    var coreB=enemyBuildings.filter(function(b){return b.type==="core";})[0];
    var trigger=battle.troops.some(function(tr){
      if(tr.dead||tr.deployT>0)return false;
      var inside=tr.x>bd.x0+0.7&&tr.x<bd.x1-0.7&&tr.z>bd.z0+0.7&&tr.z<bd.z1-0.7;
      return inside||(coreB&&coreB.hp<coreB.maxHp);
    });
    if(trigger){
      battle.guardSpawned=true;battle.guardTimer=0;
      flashToast(battle.guardSide==="player"?
        "🛡 Your camp troops joined the defense!":
        "⚔ Enemy guard troops are defending the village!");
      SFX.hero();
    }
  }
  if(battle.guardSpawned&&battle.guardQueue.length){
    battle.guardTimer-=dt;
    if(battle.guardTimer<=0){
      battle.guardTimer=0.38;
      spawnGuard(battle.guardQueue.shift(),battle.guardsSpawned);
    }
  }
  battle.guards.forEach(function(g){
    if(g.dead)return;
    if(g.frozenT>0){
      g.frozenT-=dt;
      if(Math.random()<0.25)burst(g.x,1.2+(g.flyY||0),g.z,0xbdf3ff,2,0.7,1.4,{life:0.5,size:0.9});
      g.bar.position.set(g.x,(g.flyY?g.flyY+1.55:g.kind==="captain"||g.kind==="queen"?2.15:1.95),g.z);
      g.bar.visible=g.hp<g.maxHp;
      g.bar.userData.fg.scale.x=Math.max(0,g.hp/g.maxHp);
      return;
    }
    if(g.slowT>0){g.slowT-=dt;if(g.slowT<=0)g.slowFactor=1;}
    if(g.poisonT>0){
      g.poisonT-=dt;g.poisonTick=(g.poisonTick||0)-dt;
      if(g.poisonTick<=0){g.poisonTick=0.5;
        damageTroop(g,Math.round((g.poisonDps||24)*0.5));
        burst(g.x,1+(g.flyY||0),g.z,0x2ee6a8,4,1,1.8,{life:0.5,size:0.9});
        if(g.dead)return;}
    }
    if(g.kind==="apprentice"||g.kind==="druid"){
      g.auraFxT=(g.auraFxT||0)-dt;
      battle.guards.forEach(function(o){
        if(o!==g&&!o.dead&&o.hp<o.maxHp&&Math.hypot(o.x-g.x,o.z-g.z)<=3.2)
          o.hp=Math.min(o.maxHp,o.hp+(g.kind==="druid"?34:20)*dt);
      });
      if(g.auraFxT<=0){g.auraFxT=1.2;shockRing(g.x,g.z,0x2ee6a8,3.2);}
    }
    if(["witch","ruinWitch","superWitch","furnace"].indexOf(g.kind)>=0){
      g.spawnT=(g.spawnT||2)-dt;
      if(g.spawnT<=0){
        g.spawnT=g.kind==="furnace"?3.2:g.kind==="superWitch"?5:4;
        var helperKind=g.kind==="furnace"?"fireMite":g.kind==="superWitch"?"bigSkeleton":
          g.kind==="ruinWitch"?"ruinSkeleton":"skeleton";
        var helperAlive=battle.guards.filter(function(o){return !o.dead&&o.kind===helperKind;}).length;
        if(helperAlive<6&&battle.guards.length<26)
          spawnGuard(helperKind,battle.guardsSpawned,g.x+(Math.random()-0.5)*1.6,g.z+(Math.random()-0.5)*1.6);
      }
    }
    g.cool-=dt;g.retarget-=dt;g.planT-=dt;
    var canHitAir=["archer","queen","warden","prince","champion","duke","rider","dragon","wizard","thrower","babyDragon","stormDragon","dragonRider","darkImp","superImp","witch","ruinWitch","superWitch","bowler","headhunter","apprentice","superArcher","superWizard","lavaHound","iceHound","superDragon","infernoDragon","stormOwl","poisonLizard","greedyRaven","phoenixPet","sneezyDragon"].indexOf(g.kind)>=0||!!g.flyY;
    if(!g.target||g.target.dead||g.retarget<=0){
      var best=null,bestScore=1e9;
      battle.troops.forEach(function(tr){
        if(tr.dead||tr.deployT>0||tr.burrowed||tr.invisibleT>0)return;
        if(tr.flyY&&!canHitAir)return;
        var d=Math.hypot(tr.x-g.x,tr.z-g.z);
        var inside=tr.x>bd.x0&&tr.x<bd.x1&&tr.z>bd.z0&&tr.z<bd.z1;
        var score=d+(inside?0:6); /* defend the inside first */
        score+=(tr.maxHp?tr.hp/tr.maxHp:1)*1.4; /* finish wounded attackers */
        if(tr.kind==="totemStone")score-=12; /* totem taunts guards */
        else if(tr.angryT>0)score-=6; /* angry troops draw guard fire */
        else{
          if((tr.kind==="healer"||tr.kind==="druid")&&d<9)score-=2.6; /* kill the healer */
          if(isSiegeKind(tr.kind))score-=1.6;
          /* spread fire: do not send every guard onto one knight */
          var focus=battle.guards.filter(function(o){return o!==g&&!o.dead&&o.target===tr;}).length;
          score+=Math.min(focus,4)*1.25;
          if(g.target===tr)score-=2.2; /* sticky: no target thrashing */
        }
        if(score<bestScore){bestScore=score;best=tr;}
      });
      /* leash: a lone troop outside must not drag guards off the Core.
         Guards only chase far outside if the attacker is close to them. */
      if(best&&g.post){
        var bInside=best.x>bd.x0-1&&best.x<bd.x1+1&&best.z>bd.z0-1&&best.z<bd.z1+1;
        var postD=Math.hypot(g.x-g.post.x,g.z-g.post.z);
        var leash=isHeroKind(g.kind)||g.kind==="captain"?11.5:9;
        if(!bInside&&postD>leash&&Math.hypot(best.x-g.x,best.z-g.z)>3.2)best=null;
      }
      g.target=best;g.retarget=0.4;
    }
    var tr=g.target,moving=false;
    if(g.kind==="prince"||g.kind==="frostFox"){ /* slow aura on attackers */
      g.auraFxT=(g.auraFxT||0)-dt;
      battle.troops.forEach(function(o){
        if(!o.dead&&Math.hypot(o.x-g.x,o.z-g.z)<=3.6){
          o.slowT=Math.max(o.slowT||0,0.5);
          o.slowFactor=Math.min(o.slowFactor||1,0.62);
        }});
      if(g.auraFxT<=0){g.auraFxT=1.2;shockRing(g.x,g.z,0xb07fe8,3.6);}
    }
    if(g.kind==="sakuraUnicorn"){
      battle.guards.forEach(function(o){
        if(o!==g&&!o.dead&&o.hp<o.maxHp&&Math.hypot(o.x-g.x,o.z-g.z)<=3.4)
          o.hp=Math.min(o.maxHp,o.hp+40*dt);
      });
    }
    if(g.kind==="warden"){ /* healing aura for fellow guards */
      g.auraFxT=(g.auraFxT||0)-dt;
      var wAura=troopStats("warden").auraHeal||26;
      battle.guards.forEach(function(o){
        if(o!==g&&!o.dead&&o.hp<o.maxHp&&Math.hypot(o.x-g.x,o.z-g.z)<=3.6)
          o.hp=Math.min(o.maxHp,o.hp+wAura*dt);
      });
      if(g.auraFxT<=0){g.auraFxT=1.1;shockRing(g.x,g.z,0x2ee6a8,3.6);}
    }
    if(g.kind==="healer"){
      /* guild healer guard: heal the most injured fellow guard */
      var hurt=null,hurtFrac=1;
      battle.guards.forEach(function(o){
        if(o===g||o.dead)return;
        var f=o.hp/o.maxHp;if(f<hurtFrac){hurtFrac=f;hurt=o;}
      });
      if(hurt&&hurtFrac<1){
        var hdx=hurt.x-g.x,hdz=hurt.z-g.z,hd=Math.hypot(hdx,hdz)||0.001;
        g.yaw=angleLerp(g.yaw,Math.atan2(hdx,hdz),dt*6);
        if(hd>3.4){g.x+=hdx/hd*g.speed*dt;g.z+=hdz/hd*g.speed*dt;moving=true;}
        else if(g.cool<=0){
          g.cool=0.65;
          hurt.hp=Math.min(hurt.maxHp,hurt.hp+62);
          makeBeam(new THREE.Vector3(g.x,(g.flyY||0)+1,g.z),
            new THREE.Vector3(hurt.x,1+(hurt.flyY||0),hurt.z),0x5cf0b8);
          burst(hurt.x,1.3+(hurt.flyY||0),hurt.z,0x5cf0b8,6,1.2,2.2);
        }
      }
      var hu2=g.mesh.userData;
      if(hu2.wingL){var hwf2=Math.sin(perfNow*10.5+g.ph)*0.6;
        hu2.wingL.rotation.z=-0.14-hwf2;hu2.wingR.rotation.z=0.14+hwf2;}
      g.mesh.rotation.set(0,g.yaw,0);
      g.mesh.position.set(g.x,(g.flyY||0)+Math.sin(perfNow*5+g.ph)*0.15,g.z);
      g.bar.position.set(g.x,(g.flyY||0)+1.55,g.z);
      g.bar.visible=g.hp<g.maxHp;
      g.bar.userData.fg.scale.x=Math.max(0,g.hp/g.maxHp);
      return;
    }
    if(tr){
      var dx=tr.x-g.x,dz=tr.z-g.z,dist=Math.hypot(dx,dz)||0.001;
      var reach=g.range+0.35;
      if(dist>reach){
        if(!g.flyY&&g.planT<=0){planGuardPath(g,tr);g.planT=1.3;}
        var wx=tr.x,wz=tr.z;
        if(g.path&&!g.flyY){
          while(g.pathI<g.path.length&&
                Math.hypot(g.path[g.pathI].x-g.x,g.path[g.pathI].z-g.z)<0.34)g.pathI++;
          if(g.pathI<g.path.length){wx=g.path[g.pathI].x;wz=g.path[g.pathI].z;}
        }
        var mdx=wx-g.x,mdz=wz-g.z,md=Math.hypot(mdx,mdz)||0.001;
        var sp=g.speed*(g.slowT>0?(g.slowFactor||0.55):1);
        g.x+=mdx/md*sp*dt;g.z+=mdz/md*sp*dt;
        if(!g.flyY)resolveCollision(g,enemyBuildings,[],0.3);
        g.yaw=angleLerp(g.yaw,Math.atan2(mdx,mdz),dt*9);
        moving=true;
        /* guard stuck on a wall corner: sidestep to the free side + replan */
        if(!g.flyY){
          g.stuckT=(g.stuckT||0)+dt;
          if(g.stuckT>0.8){
            if(Math.hypot(g.x-(g.lastX==null?g.x:g.lastX),g.z-(g.lastZ==null?g.z:g.lastZ))<0.14){
              g.stuckN=(g.stuckN||0)+1;
              var occG=enemyOccupancy(),sideG=g.stuckN%2?1:-1;
              for(var si=0;si<2;si++){
                var sa=g.yaw+sideG*Math.PI/2;
                var sx2=g.x+Math.sin(sa)*0.85,sz2=g.z+Math.cos(sa)*0.85;
                if(!pointBlocked(occG,sx2,sz2,0.3,-1)){g.x=sx2;g.z=sz2;break;}
                sideG=-sideG;
              }
              resolveCollision(g,enemyBuildings,[],0.3);
              g.planT=0;g.path=null;
              if(g.stuckN>=3){g.stuckN=0;g.retarget=0;} /* fresh pick */
            }else g.stuckN=0;
            g.stuckT=0;g.lastX=g.x;g.lastZ=g.z;
          }
        }
      }else{
        g.yaw=angleLerp(g.yaw,Math.atan2(dx,dz),dt*10);
        /* ranged guards step back instead of hugging a melee attacker */
        if(g.range>=2.5&&dist<1.15&&!g.flyY){
          g.x-=dx/dist*g.speed*0.75*dt;g.z-=dz/dist*g.speed*0.75*dt;
          resolveCollision(g,enemyBuildings,[],0.3);moving=true;
        }
        if(g.cool<=0){
          g.cool=g.kind==="archer"?0.85:g.kind==="queen"||isHeroKind(g.kind)?0.75:g.kind==="rider"?0.72:
            g.kind==="dragon"||g.kind==="babyDragon"?0.9:g.kind==="wizard"?1.0:g.kind==="thrower"?1.15:0.8;g.atkT=0.34;
          var dmg=g.dps*g.cool,tgt=tr;
          if(g.kind==="queen"||g.kind==="warden"||g.kind==="prince"||g.kind==="champion"){
            SFX.bolt();
            shoot(new THREE.Vector3(g.x+Math.sin(g.yaw)*0.4,1.35,g.z+Math.cos(g.yaw)*0.4),
              new THREE.Vector3(tr.x,0.9+(tr.flyY||0),tr.z),0xff4fa3,0.16,0.3,0.34,
              function(){damageTroop(tgt,dmg,"guard");
                burst(tgt.x,1+(tgt.flyY||0),tgt.z,0xffc2da,9,1.8,2.4);},
              function(){return tgt.dead?null:new THREE.Vector3(tgt.x,0.9+(tgt.flyY||0),tgt.z);},
              {trail:0xff8fd0,glow:true});
          }else if(["archer","rider","dragon","duke","wizard","thrower","babyDragon","stormDragon","dragonRider","balloon","darkImp","superImp","witch","ruinWitch","superWitch","bowler","headhunter","apprentice","superArcher","superWizard","lavaHound","iceHound","superDragon","infernoDragon","rocketBalloon","lavaPup","stormOwl","poisonLizard","greedyRaven","phoenixPet","sneezyDragon"].indexOf(g.kind)>=0){
            if(g.kind==="dragon"||g.kind==="babyDragon"||g.kind==="stormDragon")SFX.breath();else SFX.arrow();
            shoot(new THREE.Vector3(g.x+Math.sin(g.yaw)*0.35,1.15+(g.flyY||0),g.z+Math.cos(g.yaw)*0.35),
              new THREE.Vector3(tr.x,0.9+(tr.flyY||0),tr.z),0xff8a8a,0.1,0.8,0.42,
              function(){damageTroop(tgt,dmg,"guard");
                burst(tgt.x,1+(tgt.flyY||0),tgt.z,0xff8a8a,6,1.6,2);},
              function(){return tgt.dead?null:new THREE.Vector3(tgt.x,0.9+(tgt.flyY||0),tgt.z);},
              {arrow:true,trail:0xff8a8a});
          }else{
            SFX.slash();
            slashArc(g.x+Math.sin(g.yaw)*0.75,0.95,g.z+Math.cos(g.yaw)*0.75,g.yaw,
              0xff8a8a,g.kind==="captain"?1.05:0.8);
            damageTroop(tr,dmg,"guard");
          }
        }
      }
    }else{
      var pdx=g.post.x-g.x,pdz=g.post.z-g.z,pd=Math.hypot(pdx,pdz);
      if(pd>0.45){
        g.x+=pdx/pd*g.speed*0.8*dt;g.z+=pdz/pd*g.speed*0.8*dt;
        resolveCollision(g,enemyBuildings,[],0.3);
        g.yaw=angleLerp(g.yaw,Math.atan2(pdx,pdz),dt*7);
        moving=true;
      }
    }
    var u=g.mesh.userData;
    if(moving){
      g.walkPh+=dt*g.speed*3.4;
      var sw=Math.sin(g.walkPh);
      if(u.legL){u.legL.rotation.x=sw*0.68;u.legR.rotation.x=-sw*0.68;
        if(u.armR)u.armR.rotation.x=-0.25+sw*0.42;
        if(u.armL)u.armL.rotation.x=-0.55-sw*0.14;}
      if(u.hairBack)u.hairBack.rotation.x=0.1+Math.sin(g.walkPh*0.5)*0.07;
      if(u.cape)u.cape.rotation.x=0.22+Math.sin(g.walkPh*0.5+1)*0.08;
    }
    if(g.atkT>0){
      g.atkT-=dt;
      var swing=Math.sin(Math.PI*Math.max(0,1-g.atkT/0.34));
      if(u.armR&&g.kind!=="archer")u.armR.rotation.x=-2.25*swing;
      if(u.rig)u.rig.rotation.x=0.22*swing;
    }
    if(u.wingL){var gwf2=Math.sin(perfNow*10+g.ph)*0.58;
      u.wingL.rotation.z=-0.14-gwf2;u.wingR.rotation.z=0.14+gwf2;}
    g.mesh.rotation.set(0,g.yaw,0);
    g.mesh.position.set(g.x,(g.flyY||0)+(moving?Math.abs(Math.sin(g.walkPh))*(g.flyY?0.18:0.07):0),g.z);
    g.bar.position.set(g.x,g.flyY?g.flyY+1.55:g.kind==="captain"||g.kind==="queen"?2.15:g.kind==="golem"?2.35:1.95,g.z);
    g.bar.visible=g.hp<g.maxHp;
    g.bar.userData.fg.scale.x=Math.max(0,g.hp/g.maxHp);
    g.bar.userData.fg.material.color.setHex(g.hp/g.maxHp>0.45?0x2ee6a8:g.hp/g.maxHp>0.2?0xffc21c:0xff2b3a);
  });
}
/* simulated attacker for Test My Defense: deploys in waves from one side
   and drops one Lightning spell on the strongest defense cluster */
function aiBolt(){
  var best=null,bestScore=-1;
  enemyBuildings.forEach(function(b){
    if(b.dead||!defStats(b))return;
    var c=buildingCenter(b),score=defStats(b).dps;
    enemyBuildings.forEach(function(o){
      if(o===b||o.dead||!defStats(o))return;
      var oc=buildingCenter(o);
      if(Math.hypot(oc.x-c.x,oc.z-c.z)<=SPELL.radius)score+=defStats(o).dps*0.7;
    });
    if(score>bestScore){bestScore=score;best=b;}
  });
  if(!best)return;
  var c=buildingCenter(best);
  makeBolt(c.x,c.z,true);makeBolt(c.x+1.1,c.z-0.7,false);makeBolt(c.x-0.9,c.z+0.8,false);
  burst(c.x,1.4,c.z,0xffd21c,26,3.4,5);dustBurst(c.x,c.z,12,true);
  flashAt(c.x,1.6,c.z,0xffe97a,6.5,0.35);shockRing(c.x,c.z,0xffd21c,SPELL.radius);
  shake=Math.max(shake,0.45);SFX.lightning();
  enemyBuildings.slice().forEach(function(b){
    if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
    var bc=buildingCenter(b);
    if(Math.hypot(bc.x-c.x,bc.z-c.z)<=SPELL.radius)damageBuilding(b,SPELL.dmg);
  });
  flashToast("⚡ The simulated attacker dropped a Lightning spell on your defenses!");
}
function updateDefenseAI(dt){
  if(!battle.aiQueue)return;
  var total=battle.aiDeployed+battle.aiQueue.length;
  if(!battle.aiBoltUsed&&total>0&&battle.aiDeployed>=Math.ceil(total*0.55)){
    battle.aiBoltUsed=true;aiBolt();
  }
  if(!battle.aiQueue.length)return;
  battle.aiTimer-=dt;
  if(battle.aiTimer>0)return;
  battle.aiTimer=0.72;
  var kind=battle.aiQueue.shift();
  var side=battle.aiSide||{axis:"z",sign:1,edge:14};
  var spread=[0,-3.5,3.5,-7,7,-1.8,1.8,-5.2,5.2,0,-8.6,8.6];
  var off=spread[battle.aiDeployed%spread.length]+(Math.random()-0.5)*1.2;
  var edge=Math.max(-20.6,Math.min(20.6,side.edge+side.sign*2.3));
  var x=side.axis==="z"?off:edge,z=side.axis==="z"?edge:off;
  x=Math.max(-20.6,Math.min(20.6,x));z=Math.max(-20.6,Math.min(20.6,z));
  if(deployTroop(kind,x,z,true))battle.aiDeployed++;
  else battle.aiQueue.unshift(kind);
  renderDeployBar();
}
/* delayed shots run on battle time (not wall-clock), so pausing/sims stay exact */
function queueDelayedShot(delay,fn){
  if(!battle||typeof fn!=="function")return;
  if(!battle.delayedShots)battle.delayedShots=[];
  battle.delayedShots.push({t:isFinite(delay)?delay:0,fn:fn});
}

/* ---- Phase 7 pet battle AI: follow hero, fight hero's target ---- */
function updatePet(tr,dt){
  var t=troopStats(tr.kind);
  if(tr.rageT>0)tr.rageT-=dt;
  if(tr.slowT>0){tr.slowT-=dt;if(tr.slowT<=0)tr.slowFactor=1;}
  if(tr.invisibleT>0)tr.invisibleT-=dt;
  if(tr.shieldT>0)tr.shieldT-=dt;
  if(tr.spinT>0){
    tr.spinT-=dt;tr.yaw+=dt*11;
    tr.mesh.rotation.set(0,tr.yaw,0);
    tr.mesh.position.set(tr.x,(tr.flyY||0)+0.35,tr.z);
    tr.bar.position.set(tr.x,troopBarY(tr),tr.z);
    tr.bar.visible=tr.hp<tr.maxHp;
    tr.bar.userData.fg.scale.x=Math.max(0,tr.hp/tr.maxHp);
    return;
  }
  var hero=tr.heroRef&&!tr.heroRef.dead?tr.heroRef:null;
  /* special pet timers */
  if(tr.kind==="spiritFox"&&hero){
    tr.spiritT-=dt;
    if(tr.spiritT<=0){
      tr.spiritT=6;
      hero.invisibleT=Math.max(hero.invisibleT||0,2.4);
      burst(hero.x,1.2+(hero.flyY||0),hero.z,0xd9c6ff,16,2,3);
      shockRing(hero.x,hero.z,0xd9c6ff,1.8);
      showFloatText(hero.x,2.8+(hero.flyY||0),hero.z,"SPIRIT VEIL!","#d9c6ff",20);
    }
  }
  if(tr.kind==="frostFox"){
    tr.petAuraT-=dt;
    enemyBuildings.forEach(function(b){
      if(b.dead||!defStats(b))return;
      var c=buildingCenter(b);
      if(Math.hypot(c.x-tr.x,c.z-tr.z)<=3.4)b.cool=(b.cool||0)+dt*0.55;
    });
    (battle.guards||[]).forEach(function(g){
      if(!g.dead&&Math.hypot(g.x-tr.x,g.z-tr.z)<=3.4){
        g.slowT=Math.max(g.slowT||0,0.5);g.slowFactor=Math.min(g.slowFactor||1,0.6);
      }});
    if(tr.petAuraT<=0){tr.petAuraT=1.15;shockRing(tr.x,tr.z,0x7ce8ff,3.4);}
  }
  if(tr.kind==="sakuraUnicorn"&&hero&&hero.hp<hero.maxHp){
    var healAmt=Math.min(hero.maxHp-hero.hp,t.heal*dt*(tr.rageT>0?1.3:1));
    hero.hp+=healAmt;
    tr.petAuraT-=dt;
    if(tr.petAuraT<=0){
      tr.petAuraT=1.1;
      makeBeam(new THREE.Vector3(tr.x,1.1,tr.z),
        new THREE.Vector3(hero.x,1.1+(hero.flyY||0),hero.z),0xff8fd0);
      burst(hero.x,1.4+(hero.flyY||0),hero.z,0xffc2da,8,1.4,2.4);
      showFloatText(hero.x,2.6+(hero.flyY||0),hero.z,"+"+Math.round(t.heal),"#5cf0b8",18);
    }
  }
  if(tr.kind==="tunnelMole"){
    tr.moleT-=dt;
    if(tr.moleT<=0){
      tr.moleT=tr.burrowed?2.4:3.4;
      tr.burrowed=!tr.burrowed;
      dustBurst(tr.x,tr.z,12,true);
      if(!tr.burrowed){
        showFloatText(tr.x,2.2,tr.z,"MOLE STUN!","#ffb35c",19);
        enemyBuildings.forEach(function(b){
          if(b.dead||!defStats(b))return;
          var c=buildingCenter(b);
          if(Math.hypot(c.x-tr.x,c.z-tr.z)<=2.6){
            b.frozenT=Math.max(b.frozenT||0,1.4);
            burst(c.x,1.4,c.z,0xffb35c,10,2,2.8);
          }});
        (battle.guards||[]).forEach(function(g){
          if(!g.dead&&Math.hypot(g.x-tr.x,g.z-tr.z)<=2.6)g.frozenT=Math.max(g.frozenT||0,1.2);
        });
        shockRing(tr.x,tr.z,0xffb35c,2.6);
      }
    }
    if(tr.burrowed&&Math.random()<0.5)
      burst(tr.x,0.25,tr.z,0xb08968,3,1.1,1.6,{life:0.45,size:0.9});
  }
  /* choose target: guard near hero > hero target > own pick */
  tr.retarget-=dt;tr.cool-=dt;
  var guardTarget=null,guardD=4.6;
  (battle.guards||[]).forEach(function(g){
    if(g.dead)return;
    var d=Math.hypot(g.x-tr.x,g.z-tr.z);
    if(d<guardD){guardD=d;guardTarget=g;}
  });
  var buildingTarget=null;
  if(hero&&hero.target&&!hero.target.dead)buildingTarget=hero.target;
  if(tr.kind==="mightyBoar"){
    var wallBest=null,wallD=5.5;
    enemyBuildings.forEach(function(b){
      if(b.dead||b.type!=="wall")return;
      var c=buildingCenter(b),d=Math.hypot(c.x-tr.x,c.z-tr.z);
      if(d<wallD){wallD=d;wallBest=b;}
    });
    if(wallBest)buildingTarget=wallBest;
  }
  if(tr.kind==="greedyRaven"){
    var lootBest=null,lootD=8;
    enemyBuildings.forEach(function(b){
      if(b.dead||!isResourceBuilding(b.type))return;
      var c=buildingCenter(b),d=Math.hypot(c.x-tr.x,c.z-tr.z);
      if(d<lootD){lootD=d;lootBest=b;}
    });
    if(lootBest)buildingTarget=lootBest;
  }
  if(!buildingTarget&&tr.retarget<=0){
    buildingTarget=troopPickTarget(tr);tr.retarget=0.7;
  }
  if(buildingTarget&&!buildingTarget.dead)tr.target=buildingTarget;
  else if(tr.target&&tr.target.dead)tr.target=troopPickTarget(tr);
  /* movement goal */
  var goalX,goalZ,attacking=false;
  var heroDist=hero?Math.hypot(hero.x-tr.x,hero.z-tr.z):0;
  if(hero&&heroDist>7.5){goalX=hero.x;goalZ=hero.z;}
  else if(guardTarget){goalX=guardTarget.x;goalZ=guardTarget.z;attacking=true;}
  else if(tr.target){
    var tc=buildingCenter(tr.target);
    goalX=tc.x;goalZ=tc.z;attacking=true;
  }else if(hero){
    var ang=perfNow*0.7+tr.ph;
    goalX=hero.x+Math.cos(ang)*1.7;goalZ=hero.z+Math.sin(ang)*1.7;
  }else{goalX=0;goalZ=0;}
  var dx=goalX-tr.x,dz=goalZ-tr.z,dist=Math.hypot(dx,dz)||0.001;
  var reach=t.range+0.45;
  if(attacking&&tr.target&&!guardTarget){
    var bt=TYPES[tr.target.type];
    reach=Math.max(bt.w,bt.h)/2+t.range;
  }
  var moving=false;
  tr.yaw=angleLerp(tr.yaw,Math.atan2(dx,dz),dt*8);
  if(dist>reach||!attacking&&dist>0.55){
    var sp=t.speed*(tr.rageT>0?1.4:1)*(tr.slowT>0?(tr.slowFactor||0.55):1)*
      (tr.kind==="mightyBoar"&&attacking?1.45:1);
    tr.x+=dx/dist*sp*dt;tr.z+=dz/dist*sp*dt;
    tr.x=Math.max(-21.4,Math.min(21.4,tr.x));
    tr.z=Math.max(-21.4,Math.min(21.4,tr.z));
    if(!t.flying&&!tr.burrowed&&!isWallJumper(tr.kind))
      resolveCollision(tr,enemyBuildings,[],troopRadius(tr.kind));
    tr.walkPh+=dt*t.speed*3.6;
    moving=true;
  }else if(attacking&&tr.cool<=0&&!tr.burrowed){
    tr.cool=0.75;tr.atkT=0.34;
    var dmg=t.dps*tr.cool*(tr.rageT>0?1.45:1);
    var col=parseInt(PETS[tr.kind].color.slice(1),16);
    if(guardTarget){
      var gg=guardTarget;
      if(t.range>2){
        shoot(new THREE.Vector3(tr.x,1+(tr.flyY||0),tr.z),
          new THREE.Vector3(gg.x,0.95+(gg.flyY||0),gg.z),col,0.14,0.7,0.4,
          function(){
            if(t.splash)splashDamageAt(gg.x,gg.z,t.splash,dmg,null);
            else damageTroop(gg,dmg);
            if(tr.kind==="poisonLizard"&&!gg.dead){
              gg.poisonT=Math.max(gg.poisonT||0,3);
              gg.poisonDps=Math.max(gg.poisonDps||0,36);
              gg.slowT=Math.max(gg.slowT||0,2.4);gg.slowFactor=0.6;
            }
            burst(gg.x,1,gg.z,col,8,1.8,2.4);
          },
          function(){return gg.dead?null:new THREE.Vector3(gg.x,0.95,gg.z);},
          {trail:col,glow:true});
      }else{
        slashArc(tr.x+Math.sin(tr.yaw)*0.6,0.7,tr.z+Math.cos(tr.yaw)*0.6,tr.yaw,col,0.7);
        damageTroop(gg,dmg);
        if(tr.kind==="angryJelly")shockRing(gg.x,gg.z,0xff6b1a,1.4);
      }
      SFX.arrow();
    }else if(tr.target){
      var target=tr.target,tc2=buildingCenter(target);
      var bdmg=dmg;
      if(target.type==="wall"&&t.wallMul>1){
        bdmg*=t.wallMul;
        showFloatText(tc2.x,2.4,tc2.z,"BOAR CHARGE x"+t.wallMul+"!","#ffb35c",19);
        shake=Math.max(shake,0.22);
      }
      if(t.range>2||t.flying){
        shoot(new THREE.Vector3(tr.x,1+(tr.flyY||0),tr.z),
          new THREE.Vector3(tc2.x,1.2,tc2.z),col,t.splash?0.26:0.15,0.6,0.45,
          function(){
            if(t.splash)splashDamageAt(tc2.x,tc2.z,t.splash,bdmg,target);
            else damageBuilding(target,bdmg);
            if(tr.kind==="poisonLizard"&&defStats(target))target.cool=(target.cool||0)+0.8;
            burst(tc2.x,1.2,tc2.z,col,12,2.4,3);
            if(t.splash)shockRing(tc2.x,tc2.z,col,t.splash+0.6);
          },null,{trail:col,glow:true});
        if(tr.kind==="sneezyDragon")showFloatText(tr.x,3.4,tr.z,"ACHOO!","#ffc2da",19);
      }else{
        slashArc(tr.x+Math.sin(tr.yaw)*0.6,0.7,tr.z+Math.cos(tr.yaw)*0.6,tr.yaw,col,0.75);
        damageBuilding(target,bdmg);
        burst(tc2.x,0.9,tc2.z,col,7,2,2.6);
        if(tr.kind==="mightyBoar"){dustBurst(tc2.x,tc2.z,8,true);SFX.hammer();}
      }
      SFX.slash();
    }
  }
  /* animation */
  var u=tr.mesh.userData;
  if(u.legL&&moving){
    var sw=Math.sin(tr.walkPh);
    u.legL.rotation.x=sw*0.75;u.legR.rotation.x=-sw*0.75;
    if(u.armL)u.armL.rotation.x=-sw*0.75;
    if(u.armR)u.armR.rotation.x=sw*0.75;
  }
  if(u.wingL){
    var wf=Math.sin(perfNow*11+tr.ph)*0.6;
    u.wingL.rotation.z=-0.14-wf;u.wingR.rotation.z=0.14+wf;
  }
  if(u.tail)u.tail.rotation.y=Math.sin(perfNow*6+tr.ph)*0.45;
  if(tr.atkT>0){
    tr.atkT-=dt;
    var swing=Math.sin(Math.PI*Math.max(0,1-tr.atkT/0.34));
    if(u.rig)u.rig.rotation.x=0.28*swing;
    if(u.headG)u.headG.rotation.x=0.3*swing;
  }else if(u.rig)u.rig.rotation.x*=0.85;
  tr.mesh.rotation.set(0,tr.yaw,0);
  tr.mesh.position.set(tr.x,tr.burrowed?-0.55:(tr.flyY||0)+
    Math.abs(Math.sin(tr.walkPh))*(tr.flyY?0.2:isWallJumper(tr.kind)&&moving?0.5:0.08),tr.z);
  tr.bar.position.set(tr.x,troopBarY(tr),tr.z);
  tr.bar.visible=tr.hp<tr.maxHp;
  tr.bar.userData.fg.scale.x=Math.max(0,tr.hp/tr.maxHp);
  tr.bar.userData.fg.material.color.setHex(
    tr.hp/tr.maxHp>0.45?0x2ee6a8:tr.hp/tr.maxHp>0.2?0xffc21c:0xff2b3a);
}
function updateBattle(dt){
  if(!battle||battle.over)return;
  battle.time-=dt;
  if(battle.delayedShots&&battle.delayedShots.length){
    var dueShots=[];
    battle.delayedShots=battle.delayedShots.filter(function(d){
      d.t-=dt;if(d.t<=0){dueShots.push(d);return false;}return true;});
    dueShots.forEach(function(d){
      if(battle&&!battle.over&&d&&typeof d.fn==="function"){
        try{d.fn();}
        catch(dsErr){if(window.console)console.warn("Delayed shot failed",dsErr);}
      }
    });
  }
  /* Hot Candle burning patches: ground troops inside keep burning */
  if(battle.burnPatches&&battle.burnPatches.length){
    battle.burnPatches=battle.burnPatches.filter(function(p){return p.t>0;});
    battle.burnPatches.forEach(function(p){
      p.t-=dt;p.fxT-=dt;
      if(p.fxT<=0){p.fxT=0.28;
        burst(p.x+(Math.random()-0.5)*2.2,0.45,p.z+(Math.random()-0.5)*2.2,
          Math.random()<0.5?0xff8a3c:0xffd21c,4,0.8,2.2,{life:0.5,size:1.05});
        shockRing(p.x,p.z,0xff8a3c,p.r);}
      battle.troops.slice().forEach(function(tr){
        if(tr.dead||tr.flyY||tr.deployT>0)return;
        if(Math.hypot(tr.x-p.x,tr.z-p.z)<=p.r)
          damageTroop(tr,p.dps*dt,"hotCandle");
      });
    });
  }
  /* Poison Mist zones: guard DoT + slower attacks (guards and defenses) */
  if(battle.poisonZones&&battle.poisonZones.length){
    battle.poisonZones=battle.poisonZones.filter(function(z){return z.t>0;});
    battle.poisonZones.forEach(function(z){
      z.t-=dt;z.fxT-=dt;z.tick-=dt;
      if(z.fxT<=0){z.fxT=0.7;shockRing(z.x,z.z,0x2ee6a8,z.r);
        burst(z.x+(Math.random()-0.5)*3,0.8,z.z+(Math.random()-0.5)*3,
          0x2ee6a8,6,1,2,{life:0.7,size:1.1});}
      (battle.guards||[]).slice().forEach(function(g){
        if(g.dead||Math.hypot(g.x-z.x,g.z-z.z)>z.r)return;
        g.slowT=Math.max(g.slowT||0,0.6);
        g.slowFactor=Math.min(g.slowFactor||1,0.62);
        g.cool=(g.cool||0)+dt*0.4; /* attacks come slower in the mist */
        if(z.tick<=0)damageTroop(g,Math.round(z.dps*0.5),"poison");
      });
      enemyBuildings.forEach(function(b){
        if(b.dead||!defStats(b))return;
        var bc=buildingCenter(b);
        if(Math.hypot(bc.x-z.x,bc.z-z.z)<=z.r){
          b.cool=(b.cool||0)+dt*0.35; /* defenses shoot slower in the mist */
          if(z.tick<=0)damageBuilding(b,z.dps*0.075);
        }
      });
      if(z.tick<=0)z.tick=0.5;
    });
  }
  if(battle.time<=0){battle.time=0;endBattle();return;}
  if(battle.endTimer>0){battle.endTimer-=dt;if(battle.endTimer<=0){endBattle();return;}}
  updateBattleHud();
  var alive=battle.troops.filter(function(t){return !t.dead;});
  var leftToDeploy=deployableTotal();
  if(alive.length===0&&leftToDeploy===0&&battle.endTimer<0)battle.endTimer=1.2;
  updateGuards(dt);
  if(battle.meta&&battle.meta.kind==="defenseTest")updateDefenseAI(dt);
  /* Jump rings: ground troops inside gain wall-hopping */
  if(battle.jumpZones&&battle.jumpZones.length){
    battle.jumpZones=battle.jumpZones.filter(function(z){return z.t>0;});
    battle.jumpZones.forEach(function(z){
      z.t-=dt;z.fxT-=dt;
      if(z.fxT<=0){z.fxT=0.9;shockRing(z.x,z.z,0xffd21c,z.r);
        burst(z.x,0.5,z.z,0xffc2da,8,1.6,2.8);}
      battle.troops.forEach(function(tr){
        if(tr.dead||tr.flyY)return;
        if(Math.hypot(tr.x-z.x,tr.z-z.z)<=z.r)tr.jumpT=Math.max(tr.jumpT||0,0.6);
      });
    });
  }
  /* Frozen / overgrown buildings thaw over time */
  enemyBuildings.forEach(function(b){
    if(b.frozenT>0){
      b.frozenT-=dt;
      if(Math.random()<0.2){var fc2=buildingCenter(b);
        burst(fc2.x,1.9,fc2.z,0xbdf3ff,2,0.8,1.2,{life:0.55,size:0.95});}
    }
    if(b.overgrowthT>0){
      b.overgrowthT-=dt;
      if(Math.random()<0.25){var oc2=buildingCenter(b);
        burst(oc2.x,1.6,oc2.z,0x2ee6a8,3,1,1.8,{life:0.55,size:0.95});}
    }
  });

  // Frost Tower aura: slows every troop inside, ground or flying
  enemyBuildings.forEach(function(b){
    if(b.dead||b.type!=="frostTower"||b.upgrading||b.frozenT>0||b.overgrowthT>0)return;
    var fc=buildingCenter(b), ft=TYPES.frostTower;
    b.frostFxT=(b.frostFxT||0)-dt;
    var slowedAny=false;
    battle.troops.forEach(function(tr){
      if(tr.dead||tr.deployT>0)return;
      if(Math.hypot(tr.x-fc.x,tr.z-fc.z)<=ft.slowRadius){
        tr.slowT=Math.max(tr.slowT||0,0.45);
        tr.slowFactor=Math.min(tr.slowFactor||1,ft.slowFactor);
        slowedAny=true;
        if(b.frostFxT<=0&&Math.random()<0.55)
          burst(tr.x,0.8+(tr.flyY||0),tr.z,0xbdf3ff,2,0.7,1.2,{life:0.55,size:0.9});
      }
    });
    if(slowedAny&&b.frostFxT<=0){
      b.frostFxT=1.15;
      shockRing(fc.x,fc.z,0x7ce8ff,ft.slowRadius);
    }
  });

  // troops
  battle.troops.forEach(function(tr){
    if(tr.dead)return;
    var t=troopStats(tr.kind);
    if(tr.deployT>0){
      tr.deployT-=dt;
      var dk=Math.max(0,Math.min(1,1-tr.deployT/(tr.kind==="dragon"?0.85:0.42)));
      var de=1-Math.pow(1-dk,3);
      if(tr.kind==="dragon"){
        tr.mesh.position.set(
          tr.deployFromX+(tr.x-tr.deployFromX)*de,
          (tr.flyY||0)+4.5*(1-de)+Math.sin(de*Math.PI)*0.8,
          tr.deployFromZ+(tr.z-tr.deployFromZ)*de);
        var du=tr.mesh.userData;
        if(du.wingL){var dwf=Math.sin(perfNow*13+tr.ph)*0.7;
          du.wingL.rotation.z=-0.2-dwf;du.wingR.rotation.z=0.2+dwf;}
        if(dk>=1)dustBurst(tr.x,tr.z,12,true);
      }else{
        /* drop-in with a tiny bounce */
        var bounce=Math.abs(Math.sin(dk*Math.PI*1.6))*(1-dk)*0.55;
        tr.mesh.position.set(tr.x,(tr.flyY||0)+1.15*(1-de)+bounce,tr.z);
        var squash=1+Math.sin(dk*Math.PI)*0.12;
        tr.mesh.scale.set(squash,2-squash>0?1/Math.sqrt(squash):1,squash);
        if(dk>=1)tr.mesh.scale.set(1,1,1);
      }
      tr.bar.position.set(tr.x,troopBarY(tr),tr.z);
      return;
    }
    if(tr.angryT>0)tr.angryT-=dt;
    if(tr.shieldT>0)tr.shieldT-=dt;
    if(tr.isPet){updatePet(tr,dt);return;}
    if(tr.isClone&&tr.cloneT>0){
      tr.cloneT-=dt;
      if(Math.random()<0.2)burst(tr.x,0.9+(tr.flyY||0),tr.z,0xff8fd0,2,0.8,1.6,{life:0.4,size:0.85});
      if(tr.cloneT<=0){
        tr.dead=true;tr.hp=0;
        burst(tr.x,1+(tr.flyY||0),tr.z,0xffc2da,22,2.6,3.4);
        shockRing(tr.x,tr.z,0xff8fd0,1.6);
        showFloatText(tr.x,2.4+(tr.flyY||0),tr.z,"CLONE FADED","#ffc2da",17);
        if(tr.bar)tr.bar.visible=false;
        if(tr.mesh&&tr.mesh.parent)tr.mesh.parent.remove(tr.mesh);
        return;
      }
    }
    if(tr.kind==="totemStone"){
      tr.totemT-=dt;
      tr.auraFxT-=dt;
      if(tr.auraFxT<=0){tr.auraFxT=1.1;shockRing(tr.x,tr.z,0xffb35c,3.0);
        burst(tr.x,2.2,tr.z,0xffb35c,6,1.2,2);}
      tr.mesh.rotation.set(0,tr.yaw,0);
      tr.mesh.position.set(tr.x,0,tr.z);
      tr.bar.position.set(tr.x,troopBarY(tr),tr.z);
      tr.bar.visible=tr.hp<tr.maxHp;
      tr.bar.userData.fg.scale.x=Math.max(0,tr.hp/tr.maxHp);
      tr.bar.userData.fg.material.color.setHex(tr.hp/tr.maxHp>0.45?0x2ee6a8:tr.hp/tr.maxHp>0.2?0xffc21c:0xff2b3a);
      if(tr.totemT<=0)damageTroop(tr,999999,"totemExpire");
      return;
    }
    if(isSiegeKind(tr.kind)&&tr.kind!=="ram"){updateSiege(tr,dt);return;}
    if(tr.rageT>0){
      tr.rageFxT-=dt;
      if(tr.rageFxT<=0){tr.rageFxT=0.14;
        burst(tr.x,0.7+(tr.flyY||0),tr.z,0x9b5de5,3,0.7,2.4,{life:0.45,size:1.1,spread:0.5});
        burst(tr.x,0.5+(tr.flyY||0),tr.z,0xff8fd0,2,1.6,1.2,{life:0.3,size:0.8});
      }
    }
    if(tr.rageT>0)tr.rageT-=dt;
    if(tr.slowT>0){tr.slowT-=dt;if(tr.slowT<=0)tr.slowFactor=1;}
    if(tr.jumpT>0)tr.jumpT-=dt;
    if(tr.invisibleT>0){
      tr.invisibleT-=dt;
      if(Math.random()<0.3)burst(tr.x,0.8+(tr.flyY||0),tr.z,0xffe97a,2,0.8,1.6,{life:0.4,size:0.85});
      if(tr.invisibleT<=0)showFloatText(tr.x,2.4+(tr.flyY||0),tr.z,"VISIBLE!","#ffe97a",18);
    }
    if(tr.speedT>0)tr.speedT-=dt;
    if(tr.jumpHealT>0)tr.jumpHealT-=dt;
    if(tr.kind==="superMiner"&&!tr.burrowed){
      tr.invisCycleT-=dt;
      if(tr.invisCycleT<=0){tr.invisCycleT=5.2;tr.invisibleT=Math.max(tr.invisibleT||0,2);
        showFloatText(tr.x,2.4,tr.z,"INVISIBLE!","#ffe97a",18);shockRing(tr.x,tr.z,0xffd21c,1.5);}
    }
    if(tr.kind==="superHopper"&&tr.jumpHealT<=0&&tr.hp<tr.maxHp){
      var nearWall=enemyBuildings.some(function(b){
        if(b.dead||b.type!=="wall")return false;
        var wc=buildingCenter(b);return Math.hypot(wc.x-tr.x,wc.z-tr.z)<0.85;});
      if(nearWall){
        tr.jumpHealT=2.6;
        var jumpHeal=Math.round(tr.maxHp*0.16);
        tr.hp=Math.min(tr.maxHp,tr.hp+jumpHeal);
        showFloatText(tr.x,2.5,tr.z,"JUMP HEAL +"+jumpHeal,"#5cf0b8",19);
        burst(tr.x,1.1,tr.z,0x5cf0b8,12,1.8,2.6);shockRing(tr.x,tr.z,0x2ee6a8,1.7);
        SFX.healSfx();
      }
    }
    if(tr.poisonT>0){ /* spell totem poison: damage over time */
      tr.poisonT-=dt;tr.poisonTick=(tr.poisonTick||0)-dt;
      if(tr.poisonTick<=0&&!tr.dead){
        tr.poisonTick=0.5;
        damageTroop(tr,Math.round((tr.poisonDps||20)*0.5),"spellTotem");
        burst(tr.x,1+(tr.flyY||0),tr.z,0x2ee6a8,4,1,1.8,{life:0.5,size:0.9});
        if(tr.dead)return;
      }
    }
    if(tr.burnT>0){ /* flame spitter burn: damage over time */
      tr.burnT-=dt;tr.burnTick=(tr.burnTick||0)-dt;
      if(tr.burnTick<=0&&!tr.dead){
        tr.burnTick=0.5;
        damageTroop(tr,Math.round((tr.burnDps||20)*0.5),"flameSpitter");
        burst(tr.x,0.9+(tr.flyY||0),tr.z,0xff8a3c,4,1,2,{life:0.45,size:0.95});
        if(tr.dead)return;
      }
    }
    if(tr.pushT>0){ /* wind gust / scatter knockback shove */
      tr.pushT-=dt;
      tr.x+=tr.pushX*dt;tr.z+=tr.pushZ*dt;
      tr.x=Math.max(-21.4,Math.min(21.4,tr.x));
      tr.z=Math.max(-21.4,Math.min(21.4,tr.z));
      if(!tr.flyY)resolveCollision(tr,enemyBuildings,[],troopRadius(tr.kind));
    }
    if(tr.spinT>0){ /* tornado jar: spun helpless, cannot move or attack */
      tr.spinT-=dt;
      tr.yaw+=dt*11;
      tr.mesh.rotation.set(0,tr.yaw,Math.sin(perfNow*14+tr.ph)*0.16);
      tr.mesh.position.set(tr.x,(tr.flyY||0)+0.35+Math.sin(perfNow*9+tr.ph)*0.16,tr.z);
      if(Math.random()<0.5)burst(tr.x,0.8,tr.z,0xbdf3ff,2,1.4,2.4,{life:0.45,size:0.9});
      tr.bar.position.set(tr.x,troopBarY(tr),tr.z);
      tr.bar.visible=tr.hp<tr.maxHp;
      tr.bar.userData.fg.scale.x=Math.max(0,tr.hp/tr.maxHp);
      return;
    }
    if(tr.kind==="warden"){
      tr.auraFxT-=dt;
      var aura=t.auraHeal||34, auraR=t.auraRadius||3.6, healedAny=false;
      battle.troops.forEach(function(o){
        if(o===tr||o.dead||o.hp>=o.maxHp)return;
        if(Math.hypot(o.x-tr.x,o.z-tr.z)<=auraR){
          o.hp=Math.min(o.maxHp,o.hp+aura*dt);healedAny=true;
        }
      });
      if(tr.auraFxT<=0){
        tr.auraFxT=1.1;
        shockRing(tr.x,tr.z,0x2ee6a8,auraR);
        if(healedAny)burst(tr.x,1.4,tr.z,0x5cf0b8,10,1.6,2.6);
      }
    }
    if(isHeroKind(tr.kind)){
      var hStats=t;
      if(hStats.regen&&tr.hp<tr.maxHp)
        tr.hp=Math.min(tr.maxHp,tr.hp+tr.maxHp*hStats.regen*dt);
      if(tr.kind==="prince"||hStats.slowAura){
        var slowR=tr.kind==="prince"?3.8:hStats.slowAura;
        tr.petAuraT=(tr.petAuraT||0)-dt;
        enemyBuildings.forEach(function(b){
          if(b.dead||!defStats(b))return;
          var bc=buildingCenter(b);
          if(Math.hypot(bc.x-tr.x,bc.z-tr.z)<=slowR)b.cool=(b.cool||0)+dt*0.5;
        });
        (battle.guards||[]).forEach(function(g){
          if(!g.dead&&Math.hypot(g.x-tr.x,g.z-tr.z)<=slowR){
            g.slowT=Math.max(g.slowT||0,0.5);
            g.slowFactor=Math.min(g.slowFactor||1,0.62);
          }});
        if(tr.petAuraT<=0){tr.petAuraT=1.2;
          shockRing(tr.x,tr.z,tr.kind==="prince"?0xb07fe8:0x7ce8ff,slowR);}
      }
      if(hStats.rageAura){
        battle.troops.forEach(function(o){
          if(o!==tr&&!o.dead&&Math.hypot(o.x-tr.x,o.z-tr.z)<=hStats.rageAura)
            o.rageT=Math.max(o.rageT||0,0.6);
        });
      }
      if(hStats.auraDps){
        tr.auraT=(tr.auraT||0)-dt;
        if(tr.auraT<=0){
          tr.auraT=0.5;
          shockRing(tr.x,tr.z,0x7cc6f5,3);
          enemyBuildings.slice().forEach(function(b){
            if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
            var bc2=buildingCenter(b);
            if(Math.hypot(bc2.x-tr.x,bc2.z-tr.z)<=3)
              damageBuilding(b,hStats.auraDps*0.5);
          });
          (battle.guards||[]).slice().forEach(function(g){
            if(!g.dead&&Math.hypot(g.x-tr.x,g.z-tr.z)<=3)
              damageTroop(g,hStats.auraDps*0.5);
          });
        }
      }
    }
    if(tr.kind==="apprentice"){
      tr.auraFxT-=dt;
      var apAura=20,apHealed=false;
      battle.troops.forEach(function(o){
        if(o===tr||o.dead||o.hp>=o.maxHp)return;
        if(Math.hypot(o.x-tr.x,o.z-tr.z)<=3.2){
          o.hp=Math.min(o.maxHp,o.hp+apAura*dt);apHealed=true;}
      });
      if(tr.auraFxT<=0){tr.auraFxT=1.2;shockRing(tr.x,tr.z,0x2ee6a8,3.2);
        if(apHealed)burst(tr.x,1.3,tr.z,0x5cf0b8,8,1.5,2.4);}
    }
    if(["witch","ruinWitch","superWitch","furnace"].indexOf(tr.kind)>=0){
      tr.spawnT-=dt;
      if(tr.spawnT<=0){
        tr.spawnT=tr.kind==="furnace"?3.1:tr.kind==="superWitch"?5.2:tr.kind==="ruinWitch"?4.2:3.6;
        var helperKind=tr.kind==="furnace"?"fireMite":tr.kind==="superWitch"?"bigSkeleton":
          tr.kind==="ruinWitch"?"ruinSkeleton":"skeleton";
        var helperCap=tr.kind==="furnace"?10:tr.kind==="superWitch"?4:tr.kind==="ruinWitch"?8:14;
        if(spawnHelper(helperKind,tr.x,tr.z,helperCap)){
          showFloatText(tr.x,2.6,tr.z,tr.kind==="furnace"?"FIRE MITE!":
            tr.kind==="superWitch"?"BIG SKELETON!":"RISE!","#d9b8ff",18);
          SFX.skeleton&&SFX.skeleton();
        }
      }
    }
    if(tr.kind==="titan"&&t.auraDps){
      tr.auraT-=dt;
      if(tr.auraT<=0){
        tr.auraT=0.5;
        var auraDmg=t.auraDps*0.5*(tr.rageT>0?1.45:1)*(tr.dmgMul||1);
        shockRing(tr.x,tr.z,0x19f0e0,t.auraRadius);
        burst(tr.x,0.7,tr.z,0x19f0e0,10,2.2,2.6);
        enemyBuildings.slice().forEach(function(b){
          if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
          var bc=buildingCenter(b),bt2=TYPES[b.type];
          var adx=Math.max(Math.abs(bc.x-tr.x)-bt2.w/2,0),adz=Math.max(Math.abs(bc.z-tr.z)-bt2.h/2,0);
          if(Math.hypot(adx,adz)<=t.auraRadius)damageBuilding(b,auraDmg);
        });
        (battle.guards||[]).slice().forEach(function(g){
          if(!g.dead&&Math.hypot(g.x-tr.x,g.z-tr.z)<=t.auraRadius)damageTroop(g,auraDmg);
        });
      }
    }
    if(tr.kind==="babyDragon"){
      tr.enrageT-=dt;
      if(tr.enrageT<=0){
        tr.enrageT=0.35;
        var alone=!battle.troops.some(function(o){
          return o!==tr&&!o.dead&&o.flyY&&Math.hypot(o.x-tr.x,o.z-tr.z)<=5;});
        if(alone&&!tr.enraged){
          tr.enraged=true;
          showFloatText(tr.x,(tr.flyY||0)+1.8,tr.z,"ENRAGED!","#ff4fa3",22);
          burst(tr.x,(tr.flyY||0)+0.5,tr.z,0xff4fa3,16,2.2,3);
          SFX.rageSfx();
        }else if(!alone)tr.enraged=false;
      }
    }
    if(tr.kind==="ram"&&!tr.cargoReleased&&(tr.cargo||[]).length){
      var coreB2=enemyBuildings.filter(function(b){return b.type==="core"&&!b.dead;})[0];
      if(coreB2){
        var cc2=buildingCenter(coreB2);
        if(Math.hypot(cc2.x-tr.x,cc2.z-tr.z)<=3.4){
          /* ram breaks open at the Core: burst damage + guild troops pour out */
          burst(tr.x,1.2,tr.z,0xffb35c,30,3.4,4.4);
          shockRing(tr.x,tr.z,0xff8a3c,2.6);
          damageBuilding(coreB2,260);
          releaseSiegeCargo(tr);
          tr.hp=0;tr.dead=true;tr.bar.visible=false;
          if(tr.mesh)tr.mesh.visible=false;
          SFX.boom();shake=Math.max(shake,0.45);
          return;
        }
      }
    }
    tr.retarget-=dt;tr.cool-=dt;tr.replanT-=dt;tr.planT-=dt;
    if(tr.kind==="healer"){
      tr.healFxT-=dt;
      if(!tr.allyTarget||tr.allyTarget.dead||tr.retarget<=0){
        var injured=null,injScore=1e9,nearestGround=null,nearD=1e9,nearestAlly=null,nearAllyD=1e9;
        battle.troops.forEach(function(o){
          if(o===tr||o.dead||o.kind==="healer")return;
          var od=Math.hypot(o.x-tr.x,o.z-tr.z);
          if(od<nearAllyD){nearAllyD=od;nearestAlly=o;}
          if(!o.flyY){
            if(od<nearD){nearD=od;nearestGround=o;}
            if(o.hp<o.maxHp*0.97){
              /* cluster-aware: prefer wounded groups + tanks, not one far
                 straggler; sticky bonus stops ping-ponging between allies */
              var cluster=0;
              battle.troops.forEach(function(q){
                if(q!==o&&!q.dead&&!q.flyY&&q.hp<q.maxHp&&
                   Math.hypot(q.x-o.x,q.z-o.z)<=3.6)cluster++;
              });
              var score=(o.hp/o.maxHp)*6+od*0.34-Math.min(cluster,5)*0.85-
                (o.maxHp>=1800?1.1:0)-(tr.allyTarget===o?2.4:0);
              if(score<injScore){injScore=score;injured=o;}
            }
          }
        });
        /* keep healing the current ally until nearly full / far away,
           unless someone nearby is about to die */
        var cur=tr.allyTarget;
        if(cur&&!cur.dead&&!cur.flyY&&cur.hp<cur.maxHp*0.92&&
           Math.hypot(cur.x-tr.x,cur.z-tr.z)<=9&&
           !(injured&&injured!==cur&&injured.hp<injured.maxHp*0.35&&
             Math.hypot(injured.x-tr.x,injured.z-tr.z)<=7.5))
          tr.allyTarget=cur;
        else tr.allyTarget=injured||nearestGround||nearestAlly||null;
        tr.retarget=0.35;
      }
      var ally=tr.allyTarget;
      var hx=ally?ally.x:0,hz=ally?ally.z:0;
      var hdx=hx-tr.x,hdz=hz-tr.z,hdist=Math.hypot(hdx,hdz)||0.001;
      var desired=ally&&!ally.flyY&&ally.hp<ally.maxHp?3.45:3.9;
      var prevHYaw=tr.yaw;
      tr.yaw=angleLerp(tr.yaw,Math.atan2(hdx,hdz),dt*4.2);
      var hYawRate=dt>0?(((tr.yaw-prevHYaw+Math.PI*3)%(Math.PI*2))-Math.PI)/dt:0;
      tr.bank+=((Math.max(-0.42,Math.min(0.42,-hYawRate*0.22)))-tr.bank)*Math.min(1,dt*5);
      tr.mesh.rotation.set(0,tr.yaw,tr.bank);
      if(hdist>desired||hdist<desired-1.15){
        var hSpeed=t.speed*(tr.rageT>0?1.45:1)*(tr.slowT>0?(tr.slowFactor||0.55):1);
        var hDir=hdist>desired?1:-0.8; /* back off: do not hover in splash */
        tr.x+=Math.sin(tr.yaw)*hSpeed*hDir*dt;
        tr.z+=Math.cos(tr.yaw)*hSpeed*hDir*dt;
      }
      tr.walkPh+=dt*t.speed*3.2;
      var hu=tr.mesh.userData;
      if(hu.wingL){var hwf=Math.sin(perfNow*10.5+tr.ph)*0.62;
        hu.wingL.rotation.z=-0.14-hwf;hu.wingR.rotation.z=0.14+hwf;}
      if(hu.armR)hu.armR.rotation.x=-1.25+Math.sin(perfNow*4+tr.ph)*0.14;
      if(hu.armL)hu.armL.rotation.x=-0.55+Math.cos(perfNow*3.4+tr.ph)*0.16;
      if(hu.legL){hu.legL.rotation.x=Math.sin(tr.walkPh)*0.35;hu.legR.rotation.x=-Math.sin(tr.walkPh)*0.35;}
      if(hu.rig)hu.rig.rotation.x=0.16;
      if(hu.hairBack)hu.hairBack.rotation.x=0.12+Math.sin(perfNow*3+tr.ph)*0.06;
      tr.mesh.position.set(tr.x,(tr.flyY||0)+Math.sin(perfNow*5.2+tr.ph)*0.17,tr.z);
      if(ally&&!ally.flyY&&ally.hp<ally.maxHp&&hdist<=t.range&&tr.cool<=0){
        tr.cool=0.65;
        var healAmt=Math.min(ally.maxHp-ally.hp,t.heal*0.65*(tr.rageT>0?1.25:1));
        ally.hp+=healAmt;
        makeBeam(new THREE.Vector3(tr.x+Math.sin(tr.yaw)*0.35,(tr.flyY||0)+1.05,tr.z+Math.cos(tr.yaw)*0.35),
          new THREE.Vector3(ally.x,1.05,ally.z),0x5cf0b8);
        burst(ally.x,1.25,ally.z,0x5cf0b8,7,1.3,2.4);
        burst(ally.x,1.7,ally.z,0xffc2da,4,0.9,1.8);
        if(tr.healFxT<=0){
          tr.healFxT=1.15;
          showFloatText(ally.x,2.15,ally.z,"+"+Math.round(healAmt),"#5cf0b8",20);
          SFX.healSfx();
        }
      }
      tr.bar.position.set(tr.x,troopBarY(tr),tr.z);
      tr.bar.visible=tr.hp<tr.maxHp;
      tr.bar.userData.fg.scale.x=Math.max(0,tr.hp/tr.maxHp);
      tr.bar.userData.fg.material.color.setHex(tr.hp/tr.maxHp>0.45?0x2ee6a8:tr.hp/tr.maxHp>0.2?0xffc21c:0xff2b3a);
      return;
    }
    if(tr.kind==="druid"&&!tr.bear){
      tr.druidT+=dt;tr.healFxT-=dt;
      if(!tr.allyTarget||tr.allyTarget.dead||tr.retarget<=0){
        var dInjured=null,dScore=1e9,dNearest=null,dNearD=1e9;
        battle.troops.forEach(function(o){
          if(o===tr||o.dead||o.flyY||o.kind==="druid")return;
          var od=Math.hypot(o.x-tr.x,o.z-tr.z);
          if(od<dNearD){dNearD=od;dNearest=o;}
          if(o.hp<o.maxHp){
            var score=(o.hp/o.maxHp)*6+od*0.34-(tr.allyTarget===o?2.4:0);
            if(score<dScore){dScore=score;dInjured=o;}
          }
        });
        tr.allyTarget=dInjured||dNearest||null;tr.retarget=0.35;
      }
      var dAlly=tr.allyTarget;
      var transformNow=tr.healTotal>=750||tr.druidT>=15||!dAlly&&tr.druidT>4;
      if(transformNow){
        tr.bear=true;tr.allyTarget=null;tr.target=null;tr.retarget=0;
        tr.maxHp+=1450;tr.hp=Math.min(tr.maxHp,tr.hp+1450);
        tr.mesh.scale.multiplyScalar(1.42);
        showFloatText(tr.x,3.2,tr.z,"BEAR FORM!","#5cf0b8",26);
        burst(tr.x,1.2,tr.z,0x37b58a,30,3,4);shockRing(tr.x,tr.z,0x2ee6a8,2.6);
        shake=Math.max(shake,0.3);SFX.deployGolem();SFX.healSfx();
      }else{
        var dhx=dAlly?dAlly.x:0,dhz=dAlly?dAlly.z:0;
        var ddx=dhx-tr.x,ddz=dhz-tr.z,ddist=Math.hypot(ddx,ddz)||0.001;
        tr.yaw=angleLerp(tr.yaw,Math.atan2(ddx,ddz),dt*7);
        tr.bank+=(0-tr.bank)*Math.min(1,dt*5);
        tr.mesh.rotation.set(0,tr.yaw,tr.bank);
        if(ddist>3.3){
          var dSpeed=t.speed*(tr.rageT>0?1.42:1)*(tr.slowT>0?(tr.slowFactor||0.55):1);
          tr.x+=ddx/ddist*dSpeed*dt;tr.z+=ddz/ddist*dSpeed*dt;
          resolveCollision(tr,enemyBuildings,[],troopRadius(tr.kind));
          tr.walkPh+=dt*t.speed*3.4;
          var du3=tr.mesh.userData,dsw=Math.sin(tr.walkPh);
          if(du3.legL){du3.legL.rotation.x=dsw*0.65;du3.legR.rotation.x=-dsw*0.65;
            if(du3.armR)du3.armR.rotation.x=-0.9+dsw*0.3;
            if(du3.armL)du3.armL.rotation.x=-dsw*0.45;}
        }
        tr.mesh.position.set(tr.x,Math.abs(Math.sin(tr.walkPh))*0.07,tr.z);
        if(dAlly&&dAlly.hp<dAlly.maxHp&&ddist<=t.range&&tr.cool<=0){
          tr.cool=0.65;
          var dHeal=Math.min(dAlly.maxHp-dAlly.hp,t.heal*0.65*(tr.rageT>0?1.25:1));
          dAlly.hp+=dHeal;tr.healTotal+=dHeal;
          makeBeam(new THREE.Vector3(tr.x+Math.sin(tr.yaw)*0.35,1.35,tr.z+Math.cos(tr.yaw)*0.35),
            new THREE.Vector3(dAlly.x,1.05+(dAlly.flyY||0),dAlly.z),0x5cf0b8);
          burst(dAlly.x,1.25+(dAlly.flyY||0),dAlly.z,0x5cf0b8,7,1.3,2.4);
          if(tr.healFxT<=0){tr.healFxT=1.15;
            showFloatText(dAlly.x,2.15,dAlly.z,"+"+Math.round(dHeal),"#5cf0b8",20);SFX.healSfx();}
        }
        tr.bar.position.set(tr.x,troopBarY(tr),tr.z);
        tr.bar.visible=tr.hp<tr.maxHp;
        tr.bar.userData.fg.scale.x=Math.max(0,tr.hp/tr.maxHp);
        tr.bar.userData.fg.material.color.setHex(tr.hp/tr.maxHp>0.45?0x2ee6a8:tr.hp/tr.maxHp>0.2?0xffc21c:0xff2b3a);
        return;
      }
    }
    /* fight defending guard troops that come close */
    if(battle.guards&&battle.guards.length&&tr.kind!=="healer"){
      var gT=null,gD=1e9;
      battle.guards.forEach(function(g){
        if(g.dead)return;
        var d=Math.hypot(g.x-tr.x,g.z-tr.z);
        if(tr.kind==="headhunter"&&(g.kind==="captain"||g.kind==="queen"||isHeroKind(g.kind)))d-=6;
        if(d<gD){gD=d;gT=g;}
      });
      if(gT)gD=Math.hypot(gT.x-tr.x,gT.z-tr.z);
      var aggroR=tr.kind==="headhunter"?8.5:
        (tr.kind==="bomber"||tr.kind==="wallSapper"||tr.kind==="superSapper")?2.7:
        (tr.kind==="lootRunner")?2.1:
        isDefenseHunter(tr.kind)?2.4: /* giants keep walking to defenses */
        (isHeroKind(tr.kind)||tr.kind==="golem"||tr.kind==="titan")?4.2:3.6;
      if(gT&&gD<=aggroR){
        var meleeGuard=!t.flying&&["archer","warden","prince","champion","wizard","thrower","witch","ruinWitch","superWitch","bowler","headhunter","apprentice","superArcher","superWizard","darkImp","superImp","stormOwl","poisonLizard","greedyRaven","phoenixPet","sneezyDragon"].indexOf(tr.kind)<0&&!(tr.jumpT>0)&&tr.kind!=="miner";
        var clearGuard=!meleeGuard||gD<1.7||
          segmentClear(enemyOccupancy(),tr.x,tr.z,gT.x,gT.z,0.12,-1);
        if(clearGuard){
          if((tr.kind==="bomber"||tr.kind==="wallSapper"||tr.kind==="superSapper")&&gD<=1.5){explodeBomber(tr);return;}
          var gReach=(tr.bear?1.25:tr.kind==="superImp"&&!tr.firstShot?2.4:t.range)+0.4;
          var gdx=gT.x-tr.x,gdz=gT.z-tr.z;
          tr.yaw=angleLerp(tr.yaw,Math.atan2(gdx,gdz),dt*9);
          tr.bank+=(0-tr.bank)*Math.min(1,dt*5);
          if(gD>gReach){
            var gsp=t.speed*(tr.rageT>0?1.42:1)*(tr.speedT>0?1.9:1)*(tr.slowT>0?(tr.slowFactor||0.55):1);
            tr.x+=gdx/gD*gsp*dt;tr.z+=gdz/gD*gsp*dt;
            if(!t.flying&&!(tr.jumpT>0)&&!isWallJumper(tr.kind))resolveCollision(tr,enemyBuildings,[],troopRadius(tr.kind));
            tr.walkPh+=dt*t.speed*3.4;
            var gu=tr.mesh.userData,gsw=Math.sin(tr.walkPh);
            if(gu.legL){gu.legL.rotation.x=gsw*0.65;gu.legR.rotation.x=-gsw*0.65;
              if(gu.armR)gu.armR.rotation.x=-gsw*0.45;
              if(gu.armL)gu.armL.rotation.x=gsw*0.45;}
            if(gu.wingL){var gwf=Math.sin(perfNow*10+tr.ph)*0.58;
              gu.wingL.rotation.z=-0.14-gwf;gu.wingR.rotation.z=0.14+gwf;}
          }else if(tr.cool<=0){
            tr.cool=tr.kind==="archer"?0.85:tr.kind==="rider"?0.72:
              tr.kind==="dragon"||tr.kind==="babyDragon"||tr.kind==="duke"?0.9:isHeroKind(tr.kind)?0.8:
              tr.kind==="wizard"?1.0:tr.kind==="thrower"?1.15:tr.kind==="balloon"?1.1:0.7;
            tr.atkT=0.34;
            var gdmg=(tr.bear?138:t.dps)*tr.cool*(tr.rageT>0?1.45:1)*(tr.dmgMul||1)*(tr.enraged?1.6:1),gg=gT;
            if(tr.kind==="superImp"&&tr.firstShot){gdmg*=3;tr.firstShot=false;
              showFloatText(tr.x,(tr.flyY||0)+2,tr.z,"FIRST SHOT x3!","#d9b8ff",21);}
            if(["archer","rider","warden","prince","champion","wizard","thrower","dragonRider","darkImp","superImp","witch","ruinWitch","superWitch","bowler","headhunter","apprentice","superArcher","superWizard","stormOwl","poisonLizard","greedyRaven"].indexOf(tr.kind)>=0){
              SFX.arrow();
              shoot(new THREE.Vector3(tr.x,1.15+(tr.flyY||0),tr.z),
                new THREE.Vector3(gg.x,0.95+(gg.flyY||0),gg.z),
                tr.kind==="warden"?0x2ee6a8:tr.kind==="wizard"?0x9b5de5:tr.kind==="thrower"?0xff6fae:0xffd76e,
                tr.kind==="thrower"?0.3:0.12,tr.kind==="thrower"?2.2:0.7,tr.kind==="thrower"?0.75:0.4,
                function(){
                  if(t.splash)splashDamageAt(gg.x,gg.z,t.splash,gdmg,null);
                  else damageTroop(gg,gdmg);
                  if(tr.kind==="headhunter"&&!gg.dead){
                    gg.slowT=Math.max(gg.slowT||0,2.6);gg.slowFactor=0.55;
                    gg.poisonT=Math.max(gg.poisonT||0,3);gg.poisonDps=Math.max(gg.poisonDps||0,34);
                    showFloatText(gg.x,2.3,gg.z,"POISONED + SLOWED!","#5cf0b8",18);
                  }
                  if(tr.kind==="bowler"){
                    var bNext=null,bNextD=3.4;
                    battle.guards.forEach(function(o){
                      if(o===gg||o.dead)return;
                      var od=Math.hypot(o.x-gg.x,o.z-gg.z);
                      if(od<bNextD){bNextD=od;bNext=o;}});
                    if(bNext){makeBeam(new THREE.Vector3(gg.x,1,gg.z),
                      new THREE.Vector3(bNext.x,1,bNext.z),0x5c8aff);
                      damageTroop(bNext,gdmg*0.7);
                      showFloatText(bNext.x,2.2,bNext.z,"BOUNCE!","#7cc6f5",18);}
                  }
                  burst(gg.x,1,gg.z,0xffc2da,8,1.8,2.4);},
                function(){return gg.dead?null:new THREE.Vector3(gg.x,0.95,gg.z);},
                {arrow:tr.kind==="archer"||tr.kind==="rider",trail:0xff8fd0,glow:tr.kind==="wizard"});
            }else if(tr.kind==="stormDragon"){
              SFX.storm();
              makeBeam(new THREE.Vector3(tr.x,(tr.flyY||0)+0.6,tr.z),
                new THREE.Vector3(gg.x,1,gg.z),0x7cc6f5);
              damageTroop(gg,gdmg);
              var chainLeft=2,chainFrom=gg,chainDmg=gdmg;
              while(chainLeft-->0){
                var nxt=null,nxtD=3.2;
                battle.guards.forEach(function(o){
                  if(o.dead||o===chainFrom)return;
                  var od=Math.hypot(o.x-chainFrom.x,o.z-chainFrom.z);
                  if(od<nxtD){nxtD=od;nxt=o;}
                });
                if(!nxt)break;
                makeBeam(new THREE.Vector3(chainFrom.x,1,chainFrom.z),
                  new THREE.Vector3(nxt.x,1,nxt.z),0x7cc6f5);
                chainDmg*=0.62;damageTroop(nxt,chainDmg);chainFrom=nxt;
              }
            }else if(["dragon","babyDragon","balloon","lavaHound","iceHound","rocketBalloon","superDragon","infernoDragon","lavaPup","duke","sneezyDragon","phoenixPet"].indexOf(tr.kind)>=0){
              SFX.breath();
              burst(gg.x,1,gg.z,0xff8fd0,14,2.4,3);
              damageTroop(gg,gdmg);
            }else{
              SFX.slash();
              slashArc(tr.x+Math.sin(tr.yaw)*0.75,0.95,tr.z+Math.cos(tr.yaw)*0.75,
                tr.yaw,tr.kind==="hero"?0xffc2da:0xd8f2ff,tr.kind==="hero"?1.05:0.8);
              damageTroop(gg,gdmg);
              if(tr.kind==="valkyrie"){
                tr.yaw+=2.4;shockRing(tr.x,tr.z,0xff8fb8,1.7);
                showFloatText(tr.x,2.5,tr.z,"SPIN!","#ff8fb8",19);
                battle.guards.slice().forEach(function(o){
                  if(o!==gg&&!o.dead&&Math.hypot(o.x-tr.x,o.z-tr.z)<=1.7)damageTroop(o,gdmg*0.85);});
                enemyBuildings.slice().forEach(function(ob){
                  if(ob.dead||TYPES[ob.type].deco||TYPES[ob.type].trap)return;
                  var oc2=buildingCenter(ob),obt=TYPES[ob.type];
                  var odx=Math.max(Math.abs(oc2.x-tr.x)-obt.w/2,0),odz=Math.max(Math.abs(oc2.z-tr.z)-obt.h/2,0);
                  if(Math.hypot(odx,odz)<=1.55)damageBuilding(ob,gdmg*0.8);});
              }
              if(tr.kind==="hero"||tr.kind==="king")battle.guards.slice().forEach(function(o){
                if(o!==gg&&!o.dead&&Math.hypot(o.x-gg.x,o.z-gg.z)<=2.1)
                  damageTroop(o,gdmg*0.55);
              });
            }
          }
          if(tr.atkT>0){
            tr.atkT-=dt;
            var gswing=Math.sin(Math.PI*Math.max(0,1-tr.atkT/0.34));
            var gu2=tr.mesh.userData;
            if(gu2.armR&&tr.kind!=="archer")gu2.armR.rotation.x=-2.25*gswing;
            if(gu2.rig)gu2.rig.rotation.x=0.2*gswing;
          }
          tr.mesh.rotation.set(0,tr.yaw,tr.bank);
          tr.mesh.position.set(tr.x,(tr.flyY||0)+
            Math.abs(Math.sin(tr.walkPh))*(tr.flyY?0.2:tr.jumpT>0?0.55:0.07),tr.z);
          tr.bar.position.set(tr.x,troopBarY(tr),tr.z);
          tr.bar.visible=tr.hp<tr.maxHp;
          tr.bar.userData.fg.scale.x=Math.max(0,tr.hp/tr.maxHp);
          tr.bar.userData.fg.material.color.setHex(tr.hp/tr.maxHp>0.45?0x2ee6a8:
            tr.hp/tr.maxHp>0.2?0xffc21c:0xff2b3a);
          return;
        }
      }
    }
    if(!tr.target||tr.target.dead||tr.retarget<=0){
      var prevTarget=tr.target;
      tr.target=troopPickTarget(tr);tr.retarget=0.6;
      // replan on a fresh/dead target or when the old path is used up;
      // a mere target switch keeps following the old path (no A* spam)
      if(tr.target&&(!prevTarget||prevTarget.dead||!tr.path||
         tr.pathI>=tr.path.length||tr.planT<=0)){
        planTroopPath(tr);tr.planT=2.5;
      }
    }
    if(!tr.target)return;
    var c=buildingCenter(tr.target), bt=TYPES[tr.target.type];
    var dx=c.x-tr.x,dz=c.z-tr.z,dist=Math.hypot(dx,dz)||0.001;
    var reach=Math.max(bt.w,bt.h)/2+t.range;
    var flying=!!t.flying;
    // melee troops only hit when nothing (wall/building) stands between
    var canHit=dist<=reach&&(flying||["archer","warden","prince","champion","wizard","thrower","witch","ruinWitch","superWitch","bowler","headhunter","apprentice","superArcher","superWizard","darkImp","superImp","stormOwl","poisonLizard","greedyRaven","phoenixPet","sneezyDragon"].indexOf(tr.kind)>=0||
      tr.jumpT>0||tr.kind==="miner"||
      segmentClear(enemyOccupancy(),tr.x,tr.z,c.x,c.z,0.12,tr.target.id));
    if(!canHit){
      var wx=c.x,wz=c.z;
      if(!flying&&tr.path&&!(tr.jumpT>0)&&!isWallJumper(tr.kind)){
        while(tr.pathI<tr.path.length&&
              Math.hypot(tr.path[tr.pathI].x-tr.x,tr.path[tr.pathI].z-tr.z)<0.34)tr.pathI++;
        if(tr.pathI>=tr.path.length&&tr.replanT<=0&&dist>reach+0.55){
          planTroopPath(tr);tr.replanT=0.8;
          while(tr.path&&tr.pathI<tr.path.length&&
                Math.hypot(tr.path[tr.pathI].x-tr.x,tr.path[tr.pathI].z-tr.z)<0.34)tr.pathI++;
        }
        if(tr.path&&tr.pathI<tr.path.length){wx=tr.path[tr.pathI].x;wz=tr.path[tr.pathI].z;}
      }
      var mdx=wx-tr.x,mdz=wz-tr.z,md=Math.hypot(mdx,mdz)||0.001;
      // smooth heading; dragon banks into the turn, never rolls over
      var prevYaw=tr.yaw;
      tr.yaw=angleLerp(tr.yaw,Math.atan2(mdx,mdz),dt*(flying?4.0:9));
      var yawRate=dt>0?(((tr.yaw-prevYaw+Math.PI*3)%(Math.PI*2))-Math.PI)/dt:0;
      var bankTarget=flying?Math.max(-0.45,Math.min(0.45,-yawRate*0.24)):0;
      tr.bank+=(bankTarget-tr.bank)*Math.min(1,dt*5);
      tr.mesh.rotation.set(0,tr.yaw,tr.bank);
      var vx,vz;
      var speedMul=(tr.rageT>0?1.42:1)*(tr.speedT>0?1.9:1)*(tr.slowT>0?(tr.slowFactor||0.55):1)*(tr.enraged?1.28:1);
      if(tr.kind==="miner"||tr.kind==="superMiner"){
        var wasBurrowed=tr.burrowed;
        tr.burrowed=dist>reach+0.4;
        if(tr.burrowed&&!wasBurrowed){dustBurst(tr.x,tr.z,12,true);
          showFloatText(tr.x,2,tr.z,"BURROW!","#ffb35c",19);}
        if(!tr.burrowed&&wasBurrowed){dustBurst(tr.x,tr.z,14,true);
          burst(tr.x,0.6,tr.z,0xd9c6a8,12,2,3);}
        if(tr.burrowed&&Math.random()<0.5)
          burst(tr.x,0.25,tr.z,0xb08968,3,1.1,1.6,{life:0.45,size:0.9});
      }
      if(flying){
        vx=Math.sin(tr.yaw)*t.speed*speedMul;vz=Math.cos(tr.yaw)*t.speed*speedMul;
      }else{
        vx=mdx/md*t.speed*speedMul;vz=mdz/md*t.speed*speedMul;
        // separation so ground troops never overlap into one blob
        battle.troops.forEach(function(o){
          if(o===tr||o.dead||o.flyY)return;
          var sx=tr.x-o.x,sz=tr.z-o.z,sd=Math.hypot(sx,sz);
          var bigKinds=["golem","giant","paladin","yeti","titan","rootRider","frostGolem","furnace","superGiant","superYeti"];
          var want=(bigKinds.indexOf(tr.kind)>=0||bigKinds.indexOf(o.kind)>=0)?1.25:
                   (tr.kind==="hero"||o.kind==="hero")?0.95:0.82;
          if(sd>0.01&&sd<want){
            var push=(1-sd/want)*3.4;
            vx+=sx/sd*push;vz+=sz/sd*push;
          }else if(sd<=0.01){vx+=(tr.ph>3?1:-1)*1.6;}
        });
      }
      tr.x+=vx*dt;tr.z+=vz*dt;
      if(!flying&&!(tr.jumpT>0)&&tr.kind!=="miner"&&tr.kind!=="superMiner"&&!isWallJumper(tr.kind))resolveCollision(tr,enemyBuildings,[],troopRadius(tr.kind));
      tr.stuckT+=dt;
      if(tr.stuckT>0.7){
        var movedStuck=Math.hypot(tr.x-tr.lastX,tr.z-tr.lastZ);
        if(!flying&&movedStuck<0.13){
          tr.stuckN=(tr.stuckN||0)+1;
          /* sidestep to whichever side is actually free (not into a wall) */
          var occS=enemyOccupancy(),radS=troopRadius(tr.kind),sideS=tr.stuckN%2?1:-1;
          for(var ssi=0;ssi<2;ssi++){
            var sa2=tr.yaw+sideS*Math.PI/2;
            var ssx=tr.x+Math.sin(sa2)*0.9,ssz=tr.z+Math.cos(sa2)*0.9;
            if(!pointBlocked(occS,ssx,ssz,radS,-1)){tr.x=ssx;tr.z=ssz;break;}
            sideS=-sideS;
          }
          resolveCollision(tr,enemyBuildings,[],radS);
          if(tr.stuckN>=2){
            /* still stuck: pick a fresh target, excluding the blocked one
               first so we do not immediately re-choose the same building */
            tr.stuckN=0;
            var fresh=troopPickTarget(tr,tr.target?tr.target.id:null);
            if(fresh)tr.target=fresh;
            tr.retarget=0.6;
          }
          planTroopPath(tr);tr.planT=2.5;
        }else if(movedStuck>0.3)tr.stuckN=0;
        tr.stuckT=0;tr.lastX=tr.x;tr.lastZ=tr.z;
      }
      tr.walkPh+=dt*t.speed*3.4;
      var u=tr.mesh.userData, sw=Math.sin(tr.walkPh);
      if(u.legL){
        var legAmp=tr.kind==="golem"?0.5:0.72;
        u.legL.rotation.x=sw*legAmp;u.legR.rotation.x=-sw*legAmp;
        if(tr.kind==="archer"){u.armL.rotation.x=-0.95-sw*0.12;u.armR.rotation.x=sw*0.4;}
        else if(tr.kind==="rider"){u.armL.rotation.x=-0.85-sw*0.1;u.armR.rotation.x=-1.05+sw*0.12;}
        else if(tr.kind==="bomber"){u.armL.rotation.x=-0.7-sw*0.45;u.armR.rotation.x=-1.55+sw*0.2;}
        else if(tr.kind==="knight"||tr.kind==="hero"){
          u.armL.rotation.x=-0.55-sw*0.14;u.armR.rotation.x=-0.25+sw*0.42;}
        else if(tr.kind==="golem"){u.armL.rotation.x=-sw*0.62;u.armR.rotation.x=sw*0.62;
          u.armL.rotation.z=0.16;u.armR.rotation.z=-0.16;}
        else{u.armL.rotation.x=-sw*0.55;u.armR.rotation.x=sw*0.55;}
        if(tr.kind==="golem"&&Math.abs(sw)>0.96&&perfNow-(tr.lastStomp||0)>0.42){
          tr.lastStomp=perfNow;
          burst(tr.x,0.18,tr.z,0xd9c6a8,6,1.5,1.1);
          shockRing(tr.x,tr.z,0xe8d8ae,1.5);
        }
      }
      if(u.wingL){var wf2=Math.sin(perfNow*10+tr.ph)*0.58;
        u.wingL.rotation.z=-0.14-wf2;u.wingR.rotation.z=0.14+wf2;
        if(u.tail)u.tail.rotation.y=Math.sin(perfNow*3+tr.ph)*0.32;
        if(u.headG)u.headG.rotation.x=Math.sin(perfNow*5+tr.ph)*0.07;}
      if(u.hairBack)u.hairBack.rotation.x=0.1+Math.sin(tr.walkPh*0.5)*0.07;
      if(u.cape)u.cape.rotation.x=0.22+Math.sin(tr.walkPh*0.5+1)*0.08;
      if(u.headG&&!u.wingL)u.headG.rotation.x=Math.sin(tr.walkPh)*0.05;
      tr.mesh.position.set(tr.x,tr.burrowed?-0.72:(tr.flyY||0)+Math.abs(Math.sin(tr.walkPh))*(tr.flyY?0.22:tr.jumpT>0?0.6:tr.kind==="golem"||tr.kind==="ram"?0.04:0.09),tr.z);
      if(u.rig){u.rig.rotation.x=tr.flyY?0.18:0.09;
        u.rig.rotation.z=sw*(tr.flyY?0.02:tr.kind==="golem"?0.075:0.045);}
    }else{
      if(tr.kind==="bomber"||tr.kind==="wallSapper"||tr.kind==="superSapper"){explodeBomber(tr);return;}
      if((tr.kind==="miner"||tr.kind==="superMiner")&&tr.burrowed){tr.burrowed=false;dustBurst(tr.x,tr.z,14,true);
        burst(tr.x,0.6,tr.z,0xd9c6a8,12,2,3);}
      if(!flying){ /* spread around the building instead of stacking */
        battle.troops.forEach(function(o){
          if(o===tr||o.dead||o.flyY)return;
          var sx2=tr.x-o.x,sz2=tr.z-o.z,sd2=Math.hypot(sx2,sz2);
          var want2=(["golem","giant","paladin","yeti","titan","rootRider","frostGolem","furnace","superGiant","superYeti"].indexOf(tr.kind)>=0||
            ["golem","giant","paladin","yeti","titan","rootRider","frostGolem","furnace","superGiant","superYeti"].indexOf(o.kind)>=0)?1.15:0.78;
          if(sd2>0.01&&sd2<want2){
            tr.x+=sx2/sd2*(want2-sd2)*Math.min(1,dt*3.2);
            tr.z+=sz2/sd2*(want2-sd2)*Math.min(1,dt*3.2);
          }
        });
        resolveCollision(tr,enemyBuildings,[],troopRadius(tr.kind));
      }
      tr.yaw=angleLerp(tr.yaw,Math.atan2(dx,dz),dt*(flying?3.2:10));
      tr.bank+=(0-tr.bank)*Math.min(1,dt*5);
      tr.mesh.rotation.set(0,tr.yaw,tr.bank);
      tr.mesh.position.set(tr.x,(tr.flyY||0)+Math.sin(perfNow*6+tr.ph)*(tr.flyY?0.16:0.02),tr.z);
      var u3=tr.mesh.userData;
      if(u3.wingL){var wf3=Math.sin(perfNow*11+tr.ph)*0.62;
        u3.wingL.rotation.z=-0.14-wf3;u3.wingR.rotation.z=0.14+wf3;
        if(u3.tail)u3.tail.rotation.y=Math.sin(perfNow*3.4+tr.ph)*0.3;}
      if(tr.atkT>0){
        tr.atkT-=dt;
        var swing=Math.sin(Math.PI*Math.max(0,1-tr.atkT/0.34));
        if(tr.kind==="archer"){
          if(u3.armL)u3.armL.rotation.x=-1.42;
          if(u3.armR)u3.armR.rotation.x=-0.55-0.75*(1-swing);
          if(u3.headG)u3.headG.rotation.y=0.28;
        }else if(tr.kind==="rider"){
          if(u3.armL)u3.armL.rotation.x=-0.9;
          if(u3.armR)u3.armR.rotation.x=-1.35+0.35*swing;
          if(u3.rig)u3.rig.rotation.x=0.2+0.16*swing;
        }else if(tr.kind==="golem"){
          if(u3.armR)u3.armR.rotation.x=-2.3*swing;
          if(u3.armL)u3.armL.rotation.x=-2.3*swing;
          if(u3.rig)u3.rig.rotation.x=0.3*swing;
        }else if(tr.kind==="dragon"){
          if(u3.rig)u3.rig.rotation.x=0.18+0.3*swing;
          if(u3.headG)u3.headG.rotation.x=0.42*swing;
        }else{
          if(u3.armR)u3.armR.rotation.x=-2.25*swing;
          if(u3.armL)u3.armL.rotation.x=-0.55+0.45*swing;
          if(u3.rig){u3.rig.rotation.x=0.24*swing;u3.rig.rotation.y=-0.35*swing;}
          if(u3.cape)u3.cape.rotation.x=0.1+0.4*swing;
          if(u3.hairBack)u3.hairBack.rotation.x=0.06+0.3*swing;
        }
      }else{
        if(tr.kind==="archer"){
          if(u3.armL)u3.armL.rotation.x=-1.42;
          if(u3.armR)u3.armR.rotation.x=-1.25;
          if(u3.headG)u3.headG.rotation.y=0.28;
        }else if(tr.kind==="rider"){
          if(u3.armL)u3.armL.rotation.x=-0.9;
          if(u3.armR)u3.armR.rotation.x=-1.3;
        }else{
          if(u3.armR)u3.armR.rotation.x+=(tr.kind==="hero"||tr.kind==="knight"?-0.3:0-u3.armR.rotation.x)*0.18;
          if(u3.armL)u3.armL.rotation.x+=((tr.kind==="hero"||tr.kind==="knight"?-0.55:0)-u3.armL.rotation.x)*0.18;
          if(u3.rig){u3.rig.rotation.x*=0.82;u3.rig.rotation.y*=0.82;u3.rig.rotation.z*=0.82;}
          if(u3.cape)u3.cape.rotation.x=0.1+Math.sin(perfNow*2.4+tr.ph)*0.06;
          if(u3.hairBack)u3.hairBack.rotation.x=0.05+Math.sin(perfNow*2.1+tr.ph)*0.05;
        }
      }
      if(u3.legL){u3.legL.rotation.x*=0.8;u3.legR.rotation.x*=0.8;}
      if(tr.cool<=0){
        tr.cool=tr.kind==="archer"?0.85:tr.kind==="rider"?0.72:
          tr.kind==="dragon"||tr.kind==="babyDragon"||tr.kind==="duke"?0.9:isHeroKind(tr.kind)?0.8:
          tr.kind==="wizard"?1.0:tr.kind==="thrower"?1.15:tr.kind==="balloon"?1.1:
          tr.kind==="stormDragon"?1.05:tr.kind==="dragonRider"?0.95:0.7;tr.atkT=0.34;
        var dmg=(tr.bear?138:t.dps)*tr.cool*(tr.rageT>0?1.45:1)*(tr.dmgMul||1)*(tr.enraged?1.6:1);
        if((tr.kind==="ram"||tr.kind==="rootRider")&&tr.target.type==="wall")dmg*=t.wallMul||1;
        if(tr.kind==="superGiant"&&tr.target.type==="wall"){dmg*=6;
          showFloatText(c.x,2.8,c.z,"WALL PUNCH!","#7bf0e2",20);}
        if((tr.kind==="lootRunner"||tr.kind==="sneakyRunner")&&isResourceBuilding(tr.target.type))dmg*=t.lootMul||2;
        if(tr.kind==="superImp"&&tr.firstShot){dmg*=3;tr.firstShot=false;
          showFloatText(tr.x,(tr.flyY||0)+2,tr.z,"FIRST SHOT x3!","#d9b8ff",21);}
        if(tr.kind==="infernoDragon"){
          if(tr.rampTarget!==tr.target){tr.rampTarget=tr.target;tr.rampT=0;}
          tr.rampT+=tr.cool;
          dmg*=1+Math.min(2,tr.rampT*0.55);
          if(tr.rampT>2.4)showFloatText(c.x,3,c.z,"INFERNO x"+(1+Math.min(2,tr.rampT*0.55)).toFixed(1),"#ff8a5c",19);
        }
        var target=tr.target;
        var faceAng=Math.atan2(dx,dz);
        if(tr.kind==="archer"){
          SFX.arrow();
          shoot(new THREE.Vector3(tr.x+Math.sin(faceAng)*0.35,1.15,tr.z+Math.cos(faceAng)*0.35),
            new THREE.Vector3(c.x,1.3,c.z),0xffd76e,0.1,0.8,0.42,
            function(){playSfx("arrow-hit",0.55);damageBuilding(target,dmg);burst(c.x,1.2,c.z,0xffc2da,7,1.8,2.4);
              flashAt(c.x,1.3,c.z,0xffc2da,1.5,0.14);},
            null,{arrow:true,trail:0xff8fd0});
        }else if(tr.kind==="warden"){
          SFX.healSfx();
          shoot(new THREE.Vector3(tr.x+Math.sin(faceAng)*0.45,1.7,tr.z+Math.cos(faceAng)*0.45),
            new THREE.Vector3(c.x,1.35,c.z),0x2ee6a8,0.16,0.5,0.4,
            function(){damageBuilding(target,dmg);burst(c.x,1.35,c.z,0x5cf0b8,12,2.2,2.8);
              shockRing(c.x,c.z,0x2ee6a8,1.7);},
            null,{trail:0x5cf0b8,glow:true});
        }else if(tr.kind==="rider"){
          SFX.arrow();
          shoot(new THREE.Vector3(tr.x+Math.sin(faceAng)*0.45,(tr.flyY||3.95)+0.75,tr.z+Math.cos(faceAng)*0.45),
            new THREE.Vector3(c.x,1.35,c.z),0x7ce8ff,0.1,0.35,0.36,
            function(){damageBuilding(target,dmg);burst(c.x,1.35,c.z,0x7ce8ff,9,2,2.6);
              flashAt(c.x,1.4,c.z,0xbdf3ff,1.7,0.15);},
            null,{arrow:true,trail:0x7ce8ff});
        }else if(tr.kind==="dragon"){
          SFX.breath();
          for(var fi=0;fi<7;fi++){
            var fk=fi/7;
            burst(tr.x+(c.x-tr.x)*fk,(tr.flyY||4.6)+0.4+(1.1-(tr.flyY||4.6))*fk,
              tr.z+(c.z-tr.z)*fk,fi%2?0xff8fd0:0xffd21c,3,0.9,0.8,
              {grav:0.5,life:0.5,size:1.5+fk*1.6,grow:1.6,spread:0.35});
          }
          shoot(new THREE.Vector3(tr.x+Math.sin(tr.yaw)*1.15,(tr.flyY||4.6)+0.45,tr.z+Math.cos(tr.yaw)*1.15),
            new THREE.Vector3(c.x,1.2,c.z),0xff4fa3,0.27,0.25,0.42,
            function(){damageBuilding(target,dmg);
              burst(c.x,1.3,c.z,0xff8fd0,18,2.8,3.4);
              burst(c.x,1.1,c.z,0xffd21c,8,2.2,3);
              dustBurst(c.x,c.z,7,false);
              scorchDecal(c.x,c.z,1.5,0x5a2438);
              shockRing(c.x,c.z,0xff8fd0,2.1);},
            null,{trail:0xff8fd0,glow:true});
        }else if(tr.kind==="wizard"){
          SFX.bolt();
          shoot(new THREE.Vector3(tr.x+Math.sin(faceAng)*0.4,1.45,tr.z+Math.cos(faceAng)*0.4),
            new THREE.Vector3(c.x,1.3,c.z),0x9b5de5,0.2,0.9,0.45,
            function(){splashDamageAt(c.x,c.z,t.splash||1.55,dmg,target);
              burst(c.x,1.3,c.z,0xb07fe8,18,2.8,3.4);
              burst(c.x,1.1,c.z,0xffc2da,8,2,2.6);
              shockRing(c.x,c.z,0x9b5de5,1.9);},
            null,{trail:0xb07fe8,glow:true});
        }else if(tr.kind==="thrower"){
          SFX.deployKnight();
          shoot(new THREE.Vector3(tr.x+Math.sin(faceAng)*0.4,1.7,tr.z+Math.cos(faceAng)*0.4),
            new THREE.Vector3(c.x,1.1,c.z),0xff6fae,0.34,2.6,0.85,
            function(){splashDamageAt(c.x,c.z,t.splash||1.75,dmg,target);
              burst(c.x,1.2,c.z,0xff8fd0,22,3.2,3.8);
              burst(c.x,1,c.z,0xffc2da,12,2.4,3);
              dustBurst(c.x,c.z,8,false);
              shockRing(c.x,c.z,0xff6fae,2.1);},
            null,{trail:0xffc2da,glow:true});
        }else if(tr.kind==="stormDragon"){
          SFX.storm();
          chainLightningHit(tr,target,dmg,t.chain||4);
          burst(c.x,1.4,c.z,0x7cc6f5,14,2.6,3.2);
          shockRing(c.x,c.z,0x7cc6f5,2.0);
        }else if(tr.kind==="balloon"){
          SFX.hammer();
          shoot(new THREE.Vector3(tr.x,(tr.flyY||4.35)-0.7,tr.z),
            new THREE.Vector3(c.x,0.9,c.z),0x33334d,0.3,0.05,0.5,
            function(){damageBuilding(target,dmg);
              burst(c.x,1,c.z,0xff8a3c,20,3,3.8);
              dustBurst(c.x,c.z,10,true);
              shockRing(c.x,c.z,0xff8a3c,2.2);
              shake=Math.max(shake,0.18);},
            null,{trail:0xff8a3c});
        }else if(tr.kind==="babyDragon"||tr.kind==="dragonRider"||tr.kind==="duke"||tr.kind==="sneezyDragon"||tr.kind==="phoenixPet"){
          SFX.breath();
          shoot(new THREE.Vector3(tr.x+Math.sin(tr.yaw)*0.9,(tr.flyY||4.2)+0.3,tr.z+Math.cos(tr.yaw)*0.9),
            new THREE.Vector3(c.x,1.2,c.z),tr.kind==="babyDragon"?0xffa8c8:0x2ee6a8,0.24,0.25,0.4,
            function(){if(t.splash)splashDamageAt(c.x,c.z,t.splash,dmg,target);
              else damageBuilding(target,dmg);
              burst(c.x,1.3,c.z,tr.kind==="babyDragon"||tr.kind==="sneezyDragon"?0xffc2da:tr.kind==="duke"?0x7cc6f5:0x5cf0b8,16,2.6,3.2);
              shockRing(c.x,c.z,tr.kind==="babyDragon"?0xffa8c8:0x2ee6a8,1.9);},
            null,{trail:0xffc2da,glow:true});
        }else if(tr.kind==="valkyrie"){
          SFX.slash();tr.yaw+=2.4;
          slashArc(tr.x+Math.sin(faceAng)*0.8,0.95,tr.z+Math.cos(faceAng)*0.8,faceAng,0xff8fb8,1.15);
          shockRing(tr.x,tr.z,0xff8fb8,1.75);
          showFloatText(tr.x,2.6,tr.z,"SPIN!","#ff8fb8",20);
          splashDamageAt(tr.x,tr.z,1.65,dmg,target);
          burst(tr.x,0.9,tr.z,0xffc2da,16,2.6,3);
        }else if(tr.kind==="bowler"){
          SFX.hammer();
          shoot(new THREE.Vector3(tr.x+Math.sin(faceAng)*0.45,1.5,tr.z+Math.cos(faceAng)*0.45),
            new THREE.Vector3(c.x,1.0,c.z),0x5c8aff,0.34,1.1,0.5,
            function(){
              damageBuilding(target,dmg);
              burst(c.x,1.1,c.z,0x7cc6f5,18,2.8,3.4);dustBurst(c.x,c.z,9,true);
              shockRing(c.x,c.z,0x5c8aff,1.9);shake=Math.max(shake,0.16);
              var bNext=null,bNextD=3.6;
              enemyBuildings.forEach(function(ob){
                if(ob===target||ob.dead||ob.type==="wall"||TYPES[ob.type].deco||TYPES[ob.type].trap)return;
                var oc=buildingCenter(ob),od=Math.hypot(oc.x-c.x,oc.z-c.z);
                if(od<bNextD){bNextD=od;bNext=ob;}});
              if(bNext){
                var nc=buildingCenter(bNext);
                shoot(new THREE.Vector3(c.x,1.2,c.z),new THREE.Vector3(nc.x,1.0,nc.z),
                  0x5c8aff,0.3,1.3,0.42,function(){
                    damageBuilding(bNext,dmg*0.72);
                    burst(nc.x,1.1,nc.z,0x7cc6f5,14,2.5,3);
                    showFloatText(nc.x,2.7,nc.z,"BOUNCE!","#7cc6f5",20);
                    shockRing(nc.x,nc.z,0x5c8aff,1.7);
                  },null,{trail:0x7cc6f5,glow:true});
              }
            },null,{trail:0x7cc6f5,glow:true});
        }else if(tr.kind==="superArcher"){
          SFX.arrow();
          shoot(new THREE.Vector3(tr.x+Math.sin(faceAng)*0.35,1.2,tr.z+Math.cos(faceAng)*0.35),
            new THREE.Vector3(c.x,1.3,c.z),0xff8fd0,0.13,0.5,0.4,
            function(){
              damageBuilding(target,dmg);
              burst(c.x,1.2,c.z,0xffc2da,10,2,2.6);
              var dirx=c.x-tr.x,dirz=c.z-tr.z,dirL=Math.hypot(dirx,dirz)||1;
              dirx/=dirL;dirz/=dirL;
              var pierce=null,pierceScore=1e9;
              enemyBuildings.forEach(function(ob){
                if(ob===target||ob.dead||ob.type==="wall"||TYPES[ob.type].deco||TYPES[ob.type].trap)return;
                var oc=buildingCenter(ob);
                var along=(oc.x-c.x)*dirx+(oc.z-c.z)*dirz;
                var side=Math.abs((oc.x-c.x)*dirz-(oc.z-c.z)*dirx);
                if(along>0.6&&along<4.2&&side<1.15&&along+side<pierceScore){
                  pierceScore=along+side;pierce=ob;}});
              if(pierce){
                var pc=buildingCenter(pierce);
                makeBeam(new THREE.Vector3(c.x,1.3,c.z),new THREE.Vector3(pc.x,1.3,pc.z),0xff8fd0);
                damageBuilding(pierce,dmg*0.65);
                burst(pc.x,1.3,pc.z,0xffc2da,12,2.2,2.8);
                showFloatText(pc.x,2.8,pc.z,"PIERCE!","#ff8fd0",20);
              }
            },null,{arrow:true,trail:0xff8fd0});
        }else if(tr.kind==="superWizard"){
          SFX.bolt();
          shoot(new THREE.Vector3(tr.x+Math.sin(faceAng)*0.4,1.5,tr.z+Math.cos(faceAng)*0.4),
            new THREE.Vector3(c.x,1.3,c.z),0x9b5de5,0.24,0.9,0.45,
            function(){
              splashDamageAt(c.x,c.z,t.splash||1.7,dmg*0.8,target);
              burst(c.x,1.3,c.z,0xb07fe8,20,3,3.6);shockRing(c.x,c.z,0x9b5de5,2.1);
              var chained=0,fromB=target,chainDmg=dmg*0.55;
              while(chained<2){
                var fc=buildingCenter(fromB),nxt=null,nxtD=4.2;
                enemyBuildings.forEach(function(ob){
                  if(ob===fromB||ob===target||ob.dead||ob.type==="wall"||TYPES[ob.type].deco||TYPES[ob.type].trap)return;
                  var oc=buildingCenter(ob),od=Math.hypot(oc.x-fc.x,oc.z-fc.z);
                  if(od<nxtD){nxtD=od;nxt=ob;}});
                if(!nxt)break;
                var nc2=buildingCenter(nxt);
                makeBeam(new THREE.Vector3(fc.x,1.5,fc.z),new THREE.Vector3(nc2.x,1.5,nc2.z),0xb07fe8);
                damageBuilding(nxt,chainDmg);
                burst(nc2.x,1.3,nc2.z,0xb07fe8,12,2.4,3);
                fromB=nxt;chainDmg*=0.7;chained++;
              }
              if(chained)showFloatText(c.x,3.1,c.z,"CHAIN SPLASH!","#d9b8ff",20);
            },null,{trail:0xb07fe8,glow:true});
        }else if(["darkImp","superImp","witch","ruinWitch","superWitch","headhunter","apprentice","prince","champion","stormOwl","poisonLizard","greedyRaven"].indexOf(tr.kind)>=0){
          SFX.bolt();
          var shotCol=tr.kind==="headhunter"?0x2ee6a8:tr.kind==="apprentice"?0x5cf0b8:0xb07fe8;
          shoot(new THREE.Vector3(tr.x+Math.sin(faceAng)*0.4,1.3+(tr.flyY||0),tr.z+Math.cos(faceAng)*0.4),
            new THREE.Vector3(c.x,1.3,c.z),shotCol,0.17,0.7,0.42,
            function(){
              if(tr.kind==="ruinWitch")splashDamageAt(c.x,c.z,1.45,dmg,target);
              else damageBuilding(target,dmg);
              burst(c.x,1.3,c.z,shotCol,13,2.4,3);
              shockRing(c.x,c.z,shotCol,1.7);
            },null,{trail:shotCol,glow:true});
        }else if(tr.kind==="superDragon"||tr.kind==="infernoDragon"){
          SFX.breath();
          if(tr.kind==="infernoDragon"){
            makeBeam(new THREE.Vector3(tr.x+Math.sin(tr.yaw)*1.1,(tr.flyY||4.6)+0.3,tr.z+Math.cos(tr.yaw)*1.1),
              new THREE.Vector3(c.x,1.2,c.z),tr.rampT>2.4?0xff2b3a:0xff8a3c);
            damageBuilding(target,dmg);
            burst(c.x,1.3,c.z,0xff8a3c,18,2.8,3.4);shockRing(c.x,c.z,0xff8a3c,2.0);
          }else{
            shoot(new THREE.Vector3(tr.x+Math.sin(tr.yaw)*1.15,(tr.flyY||4.6)+0.45,tr.z+Math.cos(tr.yaw)*1.15),
              new THREE.Vector3(c.x,1.2,c.z),0xff4fa3,0.32,0.25,0.42,
              function(){
                splashDamageAt(c.x,c.z,t.splash||1.85,dmg,target);
                burst(c.x,1.3,c.z,0xff8fd0,24,3.2,3.8);dustBurst(c.x,c.z,10,true);
                scorchDecal(c.x,c.z,1.9,0x5a2438);shockRing(c.x,c.z,0xff8fd0,2.5);
              },null,{trail:0xff8fd0,glow:true});
          }
        }else if(["lavaHound","iceHound","lavaPup","rocketBalloon"].indexOf(tr.kind)>=0){
          if(tr.kind==="rocketBalloon"){
            SFX.hammer();
            shoot(new THREE.Vector3(tr.x,(tr.flyY||4.35)-0.7,tr.z),
              new THREE.Vector3(c.x,0.9,c.z),0x33334d,0.34,0.05,0.48,
              function(){damageBuilding(target,dmg);
                burst(c.x,1,c.z,0xff8a3c,24,3.4,4.2);dustBurst(c.x,c.z,12,true);
                shockRing(c.x,c.z,0xff8a3c,2.5);shake=Math.max(shake,0.22);},
              null,{trail:0xff8a3c});
          }else{
            SFX.breath();
            burst(c.x,1.2,c.z,tr.kind==="iceHound"?0xbdf3ff:0xff8a3c,14,2.5,3);
            damageBuilding(target,dmg);
            shockRing(c.x,c.z,tr.kind==="iceHound"?0x7ce8ff:0xff8a3c,1.8);
          }
        }else if(tr.kind==="hero"||tr.kind==="king"){
          SFX.slash();
          slashArc(tr.x+Math.sin(faceAng)*0.85,1.05,tr.z+Math.cos(faceAng)*0.85,faceAng,tr.kind==="king"?0xffb35c:0xffc2da,1.1);
          slashArc(tr.x+Math.sin(faceAng)*0.85,1.05,tr.z+Math.cos(faceAng)*0.85,faceAng,0xffd21c,0.85);
          damageBuilding(target,dmg);
          burst(c.x,1.2,c.z,0xffd21c,12,2.6,3.2);
          enemyBuildings.slice().forEach(function(ob){
            if(ob===target||ob.dead||TYPES[ob.type].deco)return;
            var oc=buildingCenter(ob);
            if(Math.hypot(oc.x-c.x,oc.z-c.z)<=2.1)damageBuilding(ob,dmg*0.55);
          });
        }else{
          if(["knight","swordsman","lootRunner","paladin","miner","superSwordsman","sneakyRunner","superMiner","hopper","superHopper","skeleton","ruinSkeleton","bigSkeleton"].indexOf(tr.kind)>=0){
            SFX.slash();
            slashArc(tr.x+Math.sin(faceAng)*0.75,0.95,tr.z+Math.cos(faceAng)*0.75,faceAng,
              tr.kind==="paladin"?0xffe97a:tr.kind==="swordsman"?0xffc2da:0xd8f2ff,
              tr.kind==="paladin"?1.05:0.8);
          }
          if(tr.kind==="frostMite"&&defStats(target)){
            if(perfNow-(target.miteChillAt||0)>1.25){
              target.miteChillAt=perfNow;
              target.frozenT=Math.max(target.frozenT||0,0.4);
              burst(c.x,1.6,c.z,0xbdf3ff,10,1.8,2.4);
              showFloatText(c.x,2.8,c.z,"CHILLED!","#bdf3ff",18);
            }
          }
          damageBuilding(target,dmg);
          burst(c.x,0.9,c.z,0xffe9a8,5,1.9,2.5);
          if(tr.kind==="ram"){
            SFX.hammer();SFX.deployGolem();
            burst(c.x,0.7,c.z,0xffb35c,16,2.8,3);
            dustBurst(c.x,c.z,12,true);
            shockRing(c.x,c.z,0xff8a3c,2.8);
            shake=Math.max(shake,0.3);
          }
          if(["golem","giant","paladin","yeti","titan","rootRider","frostGolem","furnace","superGiant","superYeti"].indexOf(tr.kind)>=0||tr.bear){
            SFX.hammer();SFX.deployGolem();
            burst(c.x,0.5,c.z,0xd9c6a8,14,2.6,2.6);
            dustBurst(c.x,c.z,10,true);
            shockRing(c.x,c.z,0xe8d8ae,2.6);
            shake=Math.max(shake,0.24);
          }
        }
      }
    }
    tr.bar.position.set(tr.x,troopBarY(tr),tr.z);
    tr.bar.visible=tr.hp<tr.maxHp;
    tr.bar.userData.fg.scale.x=Math.max(0,tr.hp/tr.maxHp);
    tr.bar.userData.fg.material.color.setHex(tr.hp/tr.maxHp>0.45?0x2ee6a8:tr.hp/tr.maxHp>0.2?0xffc21c:0xff2b3a);
  });

  // hidden traps pop up when a troop comes close (air traps watch the sky)
  enemyBuildings.forEach(function(b){
    var tt=TYPES[b.type];
    if(b.dead||!tt.trap)return;
    var tc=buildingCenter(b);
    var victim=null;
    battle.troops.forEach(function(tr){
      var triggerR=tt.airTrap?1.55:1.25;
      if(b.type==="skyMine"&&b.level>=3)triggerR=3.1; /* seeking mine senses flyers far away */
      if(b.type==="giantBoom"||b.type==="tornadoJar")triggerR=1.5;
      if(b.type==="gigaBomb")triggerR=1.85;
      var validTarget=(tt.airTrap?!!tr.flyY:!tr.flyY)&&!tr.burrowed&&!(tr.invisibleT>0);
      if(!tr.dead&&tr.deployT<=0&&validTarget&&Math.hypot(tr.x-tc.x,tr.z-tc.z)<triggerR)victim=tr;
    });
    if(!victim)return;
    b.dead=true;battle.trapHits++;
    battle.trapsTriggered.push({type:b.type,level:b.level});
    if(b.mesh){b.mesh.visible=true;
      buildingPops.push({mesh:b.mesh,t:0,base:b.mesh.scale.clone()});}
    var trapY=tt.airTrap?3.9:0.9;
    var trapLabel={bomb:"BOMB!",spring:"SPRING!",skyMine:b.level>=3?"SEEKING MINE!":"SKY MINE!",
      crystalTrap:"CRYSTAL!",airBurst:"AIR BURST!",giantBoom:"GIANT BOOM!",
      skeletonBell:"SKELETON BELL!",tornadoJar:"TORNADO!",gigaBomb:"GIGA BOMB!"}[b.type]||"TRAP!";
    var trapColor={bomb:0xff8a5c,spring:0xffd21c,skyMine:0x7cc6f5,crystalTrap:0x9b5de5,
      airBurst:0x7cc6f5,giantBoom:0xff8a5c,skeletonBell:0xffd21c,tornadoJar:0xbdf3ff,
      gigaBomb:0xff2b6e}[b.type]||0xffffff;
    flashAt(tc.x,trapY,tc.z,0xffffff,b.type==="gigaBomb"?7:3.4,0.25);
    showFloatText(tc.x,trapY+1,tc.z,trapLabel,"#ffe97a",b.type==="gigaBomb"?28:22);
    var trapBase={bomb:330,skyMine:460,crystalTrap:240,spring:80,airBurst:300,
      giantBoom:760,skeletonBell:0,tornadoJar:60,gigaBomb:1500}[b.type]||80;
    var trapDmg=Math.round(trapBase*(1+0.35*(b.level-1)));
    burst(tc.x,trapY,tc.z,trapColor,b.type==="gigaBomb"?60:26,3.4,4.2);
    shockRing(tc.x,tc.z,trapColor,b.type==="gigaBomb"?3.4:tt.airTrap?2.3:1.9);
    if(b.type==="spring"){if(!playSfx("spring-launch"))SFX.boom();}
    else if(b.type==="skeletonBell")SFX.bell();
    else if(b.type==="tornadoJar")SFX.tornado();
    else{if(!playSfx("trap-trigger"))SFX.boom();}
    shake=Math.max(shake,b.type==="gigaBomb"?0.65:0.3);
    if(b.type==="skyMine"){
      battle.troops.slice().forEach(function(o){
        if(!o.dead&&o.flyY&&Math.hypot(o.x-tc.x,o.z-tc.z)<2.1)damageTroop(o,trapDmg,b.type);
      });
      flashToast(b.level>=3?"💥 A SEEKING Sky Mine hunted your flying troops!":"💥 Sky Mine exploded under your flying troops!");
    }else if(b.type==="airBurst"){
      battle.troops.slice().forEach(function(o){
        if(!o.dead&&o.flyY&&Math.hypot(o.x-tc.x,o.z-tc.z)<2.45)damageTroop(o,trapDmg,b.type);
      });
      flashToast("💥 Air Burst shredded your flying troops!");
    }else if(b.type==="bomb"||b.type==="giantBoom"||b.type==="gigaBomb"){
      var blastR=b.type==="gigaBomb"?3.4:b.type==="giantBoom"?2.5:1.85;
      if(b.type!=="bomb")scorchDecal(tc.x,tc.z,blastR*0.9);
      battle.troops.slice().forEach(function(o){
        if(!o.dead&&!o.flyY&&Math.hypot(o.x-tc.x,o.z-tc.z)<blastR)damageTroop(o,trapDmg,b.type);
      });
      flashToast(b.type==="gigaBomb"?"💥 GIGA CRYSTAL BOMB! A colossal blast!":
        b.type==="giantBoom"?"💥 Giant Boom exploded!":"💥 Petal Bomb exploded!");
    }else if(b.type==="spring"){
      /* launch capacity grows with level: flings several small troops */
      var capacity=1+b.level, launched=0;
      var near=battle.troops.filter(function(o){
        return !o.dead&&!o.flyY&&Math.hypot(o.x-tc.x,o.z-tc.z)<1.5;})
        .sort(function(a2,b2){return Math.hypot(a2.x-tc.x,a2.z-tc.z)-Math.hypot(b2.x-tc.x,b2.z-tc.z);});
      near.forEach(function(o){
        var housing=TROOPS[o.kind]?TROOPS[o.kind].housing:99;
        if(housing<=capacity&&!isHeroKind(o.kind)&&!o.isPet&&["golem","giant","paladin","titan","yeti","rootRider","ram","frostGolem","furnace","superGiant","superYeti"].indexOf(o.kind)<0){
          capacity-=housing;launched++;
          o.mesh.position.y=2.6;
          damageTroop(o,99999,b.type);
        }
      });
      if(launched)flashToast("🌀 Spring Trap launched "+launched+" troop(s) into the air!");
      else{damageTroop(victim,trapDmg,b.type);
        flashToast("🌀 Spring Trap! The big troop only took damage.");}
    }else if(b.type==="skeletonBell"){
      var skelN=3+(b.level>=3?1:0)+(b.level>=5?1:0);
      for(var ski=0;ski<skelN;ski++){
        var ska=ski/skelN*Math.PI*2;
        spawnGuard("skeleton",battle.guardsSpawned,
          tc.x+Math.cos(ska)*0.9,tc.z+Math.sin(ska)*0.9);
      }
      SFX.skeleton();
      flashToast("🔔 Skeleton Bell! "+skelN+" skeleton guards popped out of the ground!");
    }else if(b.type==="tornadoJar"){
      battle.troops.slice().forEach(function(o){
        if(o.dead||o.flyY)return;
        var td=Math.hypot(o.x-tc.x,o.z-tc.z);
        if(td<3.3){
          /* pulled to the center and spun helpless */
          o.x+=(tc.x-o.x)*0.55;o.z+=(tc.z-o.z)*0.55;
          if(o.kind!=="ram")o.spinT=Math.max(o.spinT||0,2.2);
          damageTroop(o,trapDmg,b.type);
        }
      });
      shockRing(tc.x,tc.z,0xbdf3ff,3.3);
      flashToast("🌪 Tornado Jar! Your troops are spinning helplessly!");
    }else{ /* crystalTrap */
      battle.troops.slice().forEach(function(o){
        if(!o.dead&&!o.flyY&&Math.hypot(o.x-tc.x,o.z-tc.z)<2.0){
          o.slowT=4;o.slowFactor=0.5;damageTroop(o,trapDmg,b.type);
        }
      });
      flashToast("💎 Crystal Trap burst — troops slowed down!");
    }
    if(b.mesh)dying.push({mesh:b.mesh,t:0,baseScale:1,baseY:0,dir:1,dur:0.55,sink:0.2,dust:true});
  });

  // defenses — CoC-like: sticky target, smooth head tracking, homing shots
  enemyBuildings.forEach(function(b){
    var ds=defStats(b);
    if(b.dead||!ds||b.upgrading)return;
    var c=buildingCenter(b);
    /* Hidden Crystal Spike pops up when enemies come close (or at 51%) */
    if(b.type==="hiddenSpike"&&!b.revealed){
      var pctNow=battle.totalBuildings?battle.destroyed/battle.totalBuildings:0;
      var nearSpike=battle.troops.some(function(tr){
        return !tr.dead&&tr.deployT<=0&&Math.hypot(tr.x-c.x,tr.z-c.z)<5.4;});
      if(nearSpike||pctNow>=0.51)revealSpike(b);
      else return; /* still hidden: no shooting, no target */
    }
    if(b.frozenT>0||b.overgrowthT>0){b.beamT=0;b.beamTarget=null;b.defTarget=null;return;}
    b.cool-=dt;
    function validTarget(tr){
      if(!tr||tr.dead||tr.deployT>0||tr.burrowed||tr.invisibleT>0)return false;
      if(tr.flyY&&!ds.air)return false;
      if(!tr.flyY&&ds.airOnly)return false;
      var d=Math.hypot(tr.x-c.x,tr.z-c.z);
      if(d>ds.range)return false;
      if(ds.minRange&&d<ds.minRange)return false;
      return true;
    }
    var best=validTarget(b.defTarget)?b.defTarget:null;
    if(!best){
      var bestD=1e9;
      battle.troops.forEach(function(tr){
        if(!validTarget(tr))return;
        var d=Math.hypot(tr.x-c.x,tr.z-c.z);
        if(d<bestD){bestD=d;best=tr;}
      });
      b.defTarget=best;
    }
    /* Hero Hunter prefers heroes: switch to the nearest Queen/Warden in range */
    if(ds.crafted==="heroHunter"&&best&&!isHeroKind(best.kind)){
      var heroBest=null,heroD=1e9;
      battle.troops.forEach(function(tr){
        if(!isHeroKind(tr.kind))return;
        if(!validTarget(tr))return;
        var d=Math.hypot(tr.x-c.x,tr.z-c.z);
        if(d<heroD){heroD=d;heroBest=tr;}
      });
      if(heroBest){best=heroBest;b.defTarget=best;}
    }
    /* Totem Stone / Angry Roar taunt: defenses prefer them in range */
    if(best&&best.kind!=="totemStone"){
      var tauntBest=null,tauntD=1e9;
      battle.troops.forEach(function(tr){
        if(tr.kind!=="totemStone"&&!(tr.angryT>0))return;
        if(!validTarget(tr))return;
        var d=Math.hypot(tr.x-c.x,tr.z-c.z)+(tr.kind==="totemStone"?0:2.5);
        if(d<tauntD){tauntD=d;tauntBest=tr;}
      });
      if(tauntBest){best=tauntBest;b.defTarget=best;}
    }
    var targetYaw=best?Math.atan2(best.x-c.x,best.z-c.z):null;
    if(b.head){
      if(targetYaw!==null)b.headYaw=angleLerp(b.headYaw||0,targetYaw,Math.min(1,dt*7));
      b.head.rotation.y=b.headYaw||0;
      var rk3=0;
      if(b.recoilT>0){b.recoilT-=dt;rk3=Math.max(0,b.recoilT/0.22);}
      var hb=b.headBase||{x:0,z:0};
      b.head.position.x=hb.x-Math.sin(b.headYaw||0)*0.2*rk3;
      b.head.position.z=hb.z-Math.cos(b.headYaw||0)*0.2*rk3;
    }
    if(b.crystal&&["tower","thunder","frostTower","core","inferno","spellTotem","monolith","hiddenSpike"].indexOf(b.type)>=0){
      if(targetYaw!==null)b.crystal.rotation.y=angleLerp(b.crystal.rotation.y,targetYaw,Math.min(1,dt*6));
      else b.crystal.rotation.y+=dt*1.2;
    }
    if(b.spin){
      if(b.type==="skyEagle")b.spin.rotation.z=Math.sin(perfNow*(b.awake?5.5:1.7)+b.id)*(b.awake?0.16:0.07);
      else if(b.type==="multiGear")b.spin.rotation.x-=dt*(best?5.5:1.8); /* gears spin up in combat */
      else b.spin.rotation.z-=dt*(best?13:2.6); /* fan spins up when flyers near */
    }
    var lvlScale=1+0.34*((b.level||1)-1), gMul=battle.guardianMul||1;
    /* ---- Wind Fan: gust shoves every flyer in range backwards ---- */
    if(b.type==="windFan"){
      if(!best||b.cool>0)return;
      b.cool=ds.rate;b.recoilT=0.22;
      SFX.gust();
      shockRing(c.x,c.z,0xbdf3ff,ds.range,3.6);
      burst(c.x,4.2,c.z,0xbdf3ff,16,2.6,1.4);
      battle.troops.forEach(function(o){
        if(o.dead||!o.flyY||o.deployT>0)return;
        var dx=o.x-c.x,dz=o.z-c.z,d=Math.hypot(dx,dz);
        if(d>ds.range)return;
        var push=(o.kind==="dragon"?4.6:7.2)*(0.85+0.15*(b.level||1));
        o.pushX=dx/(d||1)*push;o.pushZ=dz/(d||1)*push;o.pushT=0.45;
        burst(o.x,0.9+(o.flyY||0),o.z,0xeaffff,6,1.6,1.2);
      });
      showFloatText(c.x,5.6,c.z,"GUST!","#bdf3ff",20);
      return;
    }
    /* ---- Spell Totem: slow / poison pulse on everyone in range ---- */
    if(b.type==="spellTotem"){
      if(!best||b.cool>0)return;
      b.cool=ds.rate;b.recoilT=0.22;
      var poisonMode=defMode(b)==="poison";
      SFX.totem();
      shockRing(c.x,c.z,poisonMode?0x2ee6a8:0x7ce8ff,ds.range,0.5);
      burst(c.x,4.6,c.z,poisonMode?0x2ee6a8:0x7ce8ff,20,2.4,2);
      showFloatText(c.x,5.8,c.z,poisonMode?"POISON PULSE!":"SLOW PULSE!",poisonMode?"#5cf0b8":"#bdf3ff",20);
      battle.troops.slice().forEach(function(o){
        if(o.dead||o.deployT>0||Math.hypot(o.x-c.x,o.z-c.z)>ds.range)return;
        if(poisonMode){
          o.poisonT=Math.max(o.poisonT||0,3);
          o.poisonDps=Math.max(o.poisonDps||0,Math.round(12*lvlScale*gMul));
          damageTroop(o,Math.round(ds.dmg*gMul),"spellTotem");
        }else{
          o.slowT=Math.max(o.slowT||0,2.6);
          o.slowFactor=Math.min(o.slowFactor||1,0.55);
          damageTroop(o,Math.round(ds.dmg*gMul),"spellTotem");
        }
        burst(o.x,0.9+(o.flyY||0),o.z,poisonMode?0x2ee6a8:0xbdf3ff,5,1.2,1.8);
      });
      return;
    }
    /* ---- Inferno Crystal: ramping beam (single) / 4 beams (multi) ---- */
    if(b.type==="inferno"){
      if(defMode(b)==="multi"){
        if(!best||b.cool>0)return;
        b.cool=ds.rate;
        var targets=battle.troops.filter(function(o){return validTarget(o);})
          .sort(function(a2,b2){return Math.hypot(a2.x-c.x,a2.z-c.z)-Math.hypot(b2.x-c.x,b2.z-c.z);})
          .slice(0,4);
        SFX.inferno();
        targets.forEach(function(o){
          makeBeam(new THREE.Vector3(c.x,4.9,c.z),
            new THREE.Vector3(o.x,0.85+(o.flyY||0),o.z),0xff8a3c);
          burst(o.x,0.9+(o.flyY||0),o.z,0xff8a3c,5,1.4,2);
          damageTroop(o,Math.round(15*lvlScale*gMul),"inferno");
        });
        return;
      }
      if(!best){b.beamT=0;b.beamTarget=null;return;}
      if(b.beamTarget!==best){b.beamTarget=best;b.beamT=0;}
      b.beamT+=dt;
      if(b.cool>0)return;
      b.cool=ds.rate;
      var ramp=Math.min(1,b.beamT/4);
      var beamDmg=Math.round((6+44*ramp)*lvlScale*gMul);
      makeBeam(new THREE.Vector3(c.x,4.9,c.z),
        new THREE.Vector3(best.x,0.85+(best.flyY||0),best.z),
        ramp>0.66?0xff2b3a:ramp>0.33?0xff6b1a:0xffd21c);
      burst(best.x,0.9+(best.flyY||0),best.z,0xff8a3c,4+Math.round(ramp*7),1.6,2.2);
      if(ramp>0.95&&Math.random()<0.3)
        showFloatText(best.x,2.2+(best.flyY||0),best.z,"MELTING!","#ff8a5c",19);
      SFX.inferno();
      damageTroop(best,beamDmg,"inferno");
      return;
    }
    /* ---- Sky Eagle: sleeps, then island-wide splash volleys ---- */
    if(b.type==="skyEagle"){
      if(!b.awake&&(battle.deployedHousing||0)>=40)wakeEagle(b);
      if(!b.awake||b.cool>0)return;
      /* aim at the densest ground group outside the blind spot */
      var eagleTarget=null,eagleScore=-1;
      battle.troops.forEach(function(o){
        if(o.dead||o.flyY||o.deployT>0)return;
        if(Math.hypot(o.x-c.x,o.z-c.z)<ds.minRange)return;
        var n=0;
        battle.troops.forEach(function(o2){
          if(!o2.dead&&!o2.flyY&&Math.hypot(o2.x-o.x,o2.z-o.z)<=ds.splash)n++;});
        var score=n*10+(o.kind==="golem"||o.kind==="hero"||o.kind==="ram"?6:0);
        if(score>eagleScore){eagleScore=score;eagleTarget=o;}
      });
      if(!eagleTarget){b.cool=0.6;return;}
      b.cool=ds.rate;b.recoilT=0.3;
      SFX.eagle();SFX.cannon();
      showFloatText(c.x,6.6,c.z,"EAGLE VOLLEY!","#ffd21c",22);
      var volleyDmg=Math.round(ds.dmg*gMul);
      [[0,0,0.95],[1.15,-0.8,1.2],[-1.05,0.85,1.45]].forEach(function(off){
        var tx=eagleTarget.x+off[0],tz=eagleTarget.z+off[1];
        shoot(new THREE.Vector3(c.x,5.4,c.z),new THREE.Vector3(tx,0.5,tz),
          0xffd21c,0.34,4.6,off[2],function(){
            burst(tx,0.8,tz,0xffc98a,26,3.6,4.2);
            dustBurst(tx,tz,16,true);
            scorchDecal(tx,tz,2.2);
            flashAt(tx,1,tz,0xffd21c,4.6,0.28);
            shockRing(tx,tz,0xffd21c,ds.splash);
            shake=Math.max(shake,0.3);SFX.boom();
            battle.troops.slice().forEach(function(o){
              if(!o.dead&&!o.flyY&&Math.hypot(o.x-tx,o.z-tz)<ds.splash)
                damageTroop(o,volleyDmg,"skyEagle");
            });
          },null,{trail:0xffd21c,targetRing:0xff2b3a});
      });
      return;
    }
    /* ---- Flame Spitter: short-range cone of fire over ground troops ---- */
    if(b.type==="flameSpitter"){
      if(!best||b.cool>0)return;
      b.cool=ds.rate;b.recoilT=0.12;
      var flameDmg=Math.round(ds.dmg*gMul);
      var fdx=best.x-c.x,fdz=best.z-c.z,fd=Math.hypot(fdx,fdz)||1;
      fdx/=fd;fdz/=fd;
      SFX.flame();
      for(var ffi=0;ffi<7;ffi++){
        var fdist=1.1+ffi*0.55, fspread=(ffi-3)*0.16;
        burst(c.x+fdx*fdist-fdz*fspread*fdist*0.35,0.75,c.z+fdz*fdist+fdx*fspread*fdist*0.35,
          ffi%2?0xff8a3c:0xffd21c,4,1.1,1.6,{life:0.4,size:1.15});
      }
      battle.troops.slice().forEach(function(o){
        if(o.dead||o.flyY||o.deployT>0)return;
        var ox=o.x-c.x,oz=o.z-c.z,od=Math.hypot(ox,oz);
        if(od>ds.range)return;
        var dot=od>0.01?(ox*fdx+oz*fdz)/od:1;
        if(dot<0.55)return; /* inside the ~57 degree cone */
        o.burnT=Math.max(o.burnT||0,1.6);
        o.burnDps=Math.max(o.burnDps||0,Math.round(20*lvlScale*gMul));
        damageTroop(o,flameDmg,"flameSpitter");
      });
      return;
    }
    /* ---- Spiky Tower: crystal spikes erupt all around it ---- */
    if(b.type==="spikyTower"){
      if(!best||b.cool>0)return;
      b.cool=ds.rate;b.recoilT=0.3;
      var spikeDmg=Math.round(ds.dmg*gMul);
      SFX.spikes();
      shockRing(c.x,c.z,0x2ee6a8,ds.range);
      for(var ssi=0;ssi<10;ssi++){
        var ssa=ssi/10*Math.PI*2+perfNow*0.7;
        burst(c.x+Math.cos(ssa)*(ds.range-0.5),0.5,c.z+Math.sin(ssa)*(ds.range-0.5),
          0xdfe6f2,5,1.3,3.2,{life:0.5,size:1.0});
        burst(c.x+Math.cos(ssa)*1.7,0.4,c.z+Math.sin(ssa)*1.7,0x2ee6a8,3,0.9,2.4,{life:0.45});
      }
      showFloatText(c.x,3.4,c.z,"SPIKES!","#5cf0b8",19);
      battle.troops.slice().forEach(function(o){
        if(o.dead||o.flyY||o.deployT>0)return;
        var ox=o.x-c.x,oz=o.z-c.z,od=Math.hypot(ox,oz);
        if(od>ds.range)return;
        damageTroop(o,spikeDmg,"spikyTower");
        if(!o.dead&&o.kind!=="ram"){
          var kb=(o.kind==="golem"||o.kind==="hero"||o.kind==="warden")?2.2:5.4;
          o.pushX=ox/(od||1)*kb;o.pushZ=oz/(od||1)*kb;o.pushT=0.32;
        }
      });
      return;
    }
    if(!best||b.cool>0)return;
    b.cool=ds.rate;b.recoilT=0.22;
    var dmg=Math.round(ds.dmg*(battle.guardianMul||1)*
      (b.type==="revengeTower"?revengeMul(b.revengeStacks):1)), troop=best, src=b.type;
    var fromY=b.type==="thunder"?4.85:b.type==="tower"?4.9:b.type==="frostTower"?4.75:
      b.type==="petalTower"?4.45:b.type==="core"?4.7:b.type==="skyCannon"?3.4:
      b.type==="crossbow"?4.35:b.type==="boomTower"?4.15:b.type==="petalScatter"?4.0:
      b.type==="hiddenSpike"?2.9:b.type==="monolith"?4.6:
      b.type==="twinArcher"?4.35:b.type==="ricochet"?3.1:b.type==="multiGear"?3.9:
      b.type==="stormWizard"?5.2:b.type==="firecracker"?4.6:b.type==="revengeTower"?4.7:
      b.type==="craftStation"?3.6:
      b.type==="mortar"?2.3:2.15;
    var from=new THREE.Vector3(c.x,fromY,c.z);
    var distT=Math.hypot(troop.x-c.x,troop.z-c.z);
    function aimPoint(){return new THREE.Vector3(troop.x,0.75+(troop.flyY||0),troop.z);}
    function trackFn(){return troop.dead?null:aimPoint();}
    function groupCenter(radius,groundOnly){
      var gx=troop.x,gz=troop.z,n=1;
      battle.troops.forEach(function(o){
        if(o===troop||o.dead)return;
        if(groundOnly&&o.flyY)return;
        if(Math.hypot(o.x-troop.x,o.z-troop.z)<=radius){gx+=o.x;gz+=o.z;n++;}
      });
      return {x:gx/n,z:gz/n};
    }
    if(b.type==="mortar"){
      if(!playSfx("mortar-fire"))SFX.cannon();muzzleFlash(from.x,from.y,from.z,0xff8fb8);
      burst(from.x,from.y,from.z,0xff8fb8,9,1.8,2);
      var gc=groupCenter(ds.splash,true);
      /* lead the group: shells land where the troops are heading */
      var tx=gc.x,tz=gc.z;
      shoot(from,new THREE.Vector3(tx,0.5,tz),0xff4fa3,0.3,3.6,Math.min(1.25,0.65+distT*0.07),
        function(){
          burst(tx,0.7,tz,0xff8fb8,22,3.2,3.8);
          dustBurst(tx,tz,14,true);
          scorchDecal(tx,tz,1.8);
          flashAt(tx,0.9,tz,0xff8fd0,3.8,0.25);
          shake=Math.max(shake,0.2);playSfx("cannon-hit",0.8);
          shockRing(tx,tz,0xff8fd0,ds.splash);
          battle.troops.slice().forEach(function(o){
            if(!o.dead&&!o.flyY&&Math.hypot(o.x-tx,o.z-tz)<ds.splash)damageTroop(o,dmg,src);
          });
        },null,{trail:0xff8fd0,targetRing:0xff2b3a});
    }else if(b.type==="petalTower"||b.type==="core"){
      var petal=b.type==="petalTower";
      SFX.bolt();muzzleFlash(from.x,from.y,from.z,petal?0xff8fb8:0x9b5de5);
      burst(from.x,from.y,from.z,petal?0xffc2da:0xc39aff,8,1.6,1.8);
      shoot(from,aimPoint(),petal?0xff4fa3:0x9b5de5,0.24,0.7,Math.max(0.3,Math.min(0.6,distT/15)),
        function(){
          var ix=troop.x,iz=troop.z;
          burst(ix,0.9+(troop.flyY||0),iz,petal?0xff8fb8:0xc39aff,18,2.8,3.2);
          flashAt(ix,1+(troop.flyY||0),iz,petal?0xffc2da:0xc39aff,3,0.2);
          shockRing(ix,iz,petal?0xff8fd0:0x9b5de5,ds.splash,0.14+(troop.flyY||0));
          battle.troops.slice().forEach(function(o){
            if(!o.dead&&Math.hypot(o.x-ix,o.z-iz)<ds.splash)
              damageTroop(o,o===troop?dmg:Math.round(dmg*0.75),src);
          });
        },trackFn,{trail:petal?0xff8fd0:0xc39aff,glow:true});
    }else if(b.type==="skyCannon"){
      SFX.bolt();muzzleFlash(from.x,from.y,from.z,0x7cc6f5);
      burst(from.x,from.y,from.z,0x7cc6f5,7,1.6,1.6);
      shoot(from,aimPoint(),0x7cc6f5,0.2,0.4,Math.max(0.26,Math.min(0.5,distT/17)),
        function(){damageTroop(troop,dmg,src);burst(troop.x,0.9+(troop.flyY||0),troop.z,0x7cc6f5,12,2.2,2.6);},
        trackFn,{trail:0x7cc6f5});
    }else if(b.type==="cannon"){
      SFX.cannon();muzzleFlash(from.x,from.y,from.z,0xffc98a);
      burst(from.x,from.y,from.z,0xffc98a,7,1.6,1.6);
      shoot(from,new THREE.Vector3(troop.x,0.65,troop.z),0x33334d,0.23,1.2,Math.max(0.28,Math.min(0.55,distT/14)),
        function(){
          var ix=troop.x,iz=troop.z;
          burst(ix,0.6,iz,0xff8a5c,11,2.2,2.8);
          dustBurst(ix,iz,8,false);
          flashAt(ix,0.8,iz,0xffc98a,2.4,0.2);
          battle.troops.slice().forEach(function(o){
            if(o.dead||o.flyY)return;
            if(o===troop)damageTroop(o,dmg,src);
            else if(Math.hypot(o.x-ix,o.z-iz)<1.0)damageTroop(o,Math.round(dmg*0.45),src);
          });
        },
        function(){return troop.dead?null:new THREE.Vector3(troop.x,0.65,troop.z);});
    }else if(b.type==="frostTower"){
      SFX.bolt();muzzleFlash(from.x,from.y,from.z,0xbdf3ff);
      burst(from.x,from.y,from.z,0x7ce8ff,8,1.5,1.8);
      shoot(from,aimPoint(),0xbdf3ff,0.17,0.3,Math.max(0.26,Math.min(0.5,distT/16)),
        function(){
          troop.slowT=Math.max(troop.slowT||0,2.2);
          troop.slowFactor=Math.min(troop.slowFactor||1,TYPES.frostTower.slowFactor);
          damageTroop(troop,dmg,src);
          burst(troop.x,0.9+(troop.flyY||0),troop.z,0xbdf3ff,13,2,2.5);
          shockRing(troop.x,troop.z,0x7ce8ff,1.55);
        },trackFn,{trail:0x7ce8ff,glow:true});
    }else if(b.type==="thunder"){
      SFX.zap();muzzleFlash(from.x,from.y,from.z,0xffd21c);
      var chainTargets=[troop],falloff=[1,0.7,0.5,0.35];
      while(chainTargets.length<ds.chain){
        var last=chainTargets[chainTargets.length-1],next=null,nextD=2.6;
        battle.troops.forEach(function(o){
          if(o.dead||o.deployT>0||chainTargets.indexOf(o)>=0)return;
          var d=Math.hypot(o.x-last.x,o.z-last.z);
          if(d<nextD){nextD=d;next=o;}
        });
        if(!next)break;
        chainTargets.push(next);
      }
      var arcFrom=from;
      chainTargets.forEach(function(ct,i){
        var to=new THREE.Vector3(ct.x,0.75+(ct.flyY||0),ct.z);
        makeArc(arcFrom,to);
        burst(ct.x,0.75+(ct.flyY||0),ct.z,0xffd21c,7,1.8,2.2);
        damageTroop(ct,Math.round(dmg*falloff[i]),src);
        arcFrom=to;
      });
    }else if(b.type==="hiddenSpike"){
      SFX.spikeZap();muzzleFlash(from.x,from.y,from.z,0xb07fe8);
      makeArc(from,new THREE.Vector3(troop.x,0.8+(troop.flyY||0),troop.z));
      burst(troop.x,0.85+(troop.flyY||0),troop.z,0xb07fe8,8,1.8,2.2);
      damageTroop(troop,dmg,src);
    }else if(b.type==="crossbow"){
      SFX.crossbow();muzzleFlash(from.x,from.y,from.z,0x19d3c5);
      shoot(from,aimPoint(),0x19d3c5,0.11,0.18,Math.max(0.18,Math.min(0.42,distT/22)),
        function(){damageTroop(troop,dmg,src);
          burst(troop.x,0.85+(troop.flyY||0),troop.z,0x19d3c5,5,1.4,1.8);},
        trackFn,{arrow:true,trail:0x7bf0e2});
    }else if(b.type==="boomTower"){
      SFX.cannon();muzzleFlash(from.x,from.y,from.z,0xff8a5c);
      burst(from.x,from.y,from.z,0xff8a5c,8,1.6,1.8);
      shoot(from,new THREE.Vector3(troop.x,0.6,troop.z),0x33334d,0.27,1.5,
        Math.max(0.34,Math.min(0.62,distT/13)),
        function(){
          var ix=troop.x,iz=troop.z;
          burst(ix,0.8,iz,0xff8a5c,22,3,3.6);
          dustBurst(ix,iz,12,false);
          flashAt(ix,0.9,iz,0xffc98a,3.6,0.24);
          shockRing(ix,iz,0xff8a5c,ds.splash);
          shake=Math.max(shake,0.2);
          battle.troops.slice().forEach(function(o){
            if(!o.dead&&!o.flyY&&Math.hypot(o.x-ix,o.z-iz)<ds.splash)
              damageTroop(o,o===troop?dmg:Math.round(dmg*0.8),src);
          });
        },
        function(){return troop.dead?null:new THREE.Vector3(troop.x,0.6,troop.z);},
        {trail:0xff8a5c});
    }else if(b.type==="petalScatter"){
      SFX.scatter();muzzleFlash(from.x,from.y,from.z,0xff8fb8);
      burst(from.x,from.y,from.z,0xffc2da,14,2.2,2);
      shoot(from,aimPoint(),0xff4fa3,0.3,0.55,Math.max(0.26,Math.min(0.5,distT/16)),
        function(){
          var ix=troop.x,iz=troop.z;
          burst(ix,0.9+(troop.flyY||0),iz,0xff8fb8,26,3.2,3.4);
          flashAt(ix,1+(troop.flyY||0),iz,0xffc2da,3.8,0.22);
          shockRing(ix,iz,0xff8fd0,ds.splash,0.14+(troop.flyY||0));
          shake=Math.max(shake,0.22);
          battle.troops.slice().forEach(function(o){
            if(o.dead)return;
            var od=Math.hypot(o.x-ix,o.z-iz);
            /* cone: troops between tower and impact also get clipped */
            var coneHit=false;
            if(od>=ds.splash){
              var vx=ix-c.x,vz=iz-c.z,vl=Math.hypot(vx,vz)||1;
              var tProj=((o.x-c.x)*vx+(o.z-c.z)*vz)/(vl*vl);
              if(tProj>0.25&&tProj<1){
                var px=c.x+vx*tProj,pz=c.z+vz*tProj;
                if(Math.hypot(o.x-px,o.z-pz)<1.15)coneHit=true;
              }
            }
            if(od<ds.splash||coneHit){
              damageTroop(o,Math.round(dmg*(od<ds.splash?(o===troop?1:0.65):0.4)),src);
              if(!o.dead&&o.kind!=="ram"){
                var kx=o.x-c.x,kz=o.z-c.z,kd=Math.hypot(kx,kz)||1;
                var kb=(o.kind==="golem"||o.kind==="hero"||o.kind==="warden")?3.0:7.6;
                o.pushX=kx/kd*kb;o.pushZ=kz/kd*kb;o.pushT=0.38;
              }
            }
          });
        },trackFn,{trail:0xff8fd0,glow:true});
    }else if(b.type==="twinArcher"){
      /* two archers alternate; the second splits to another target if one is in range */
      b.twinFlip=!b.twinFlip;
      var twinOff=b.twinFlip?-0.42:0.42;
      var twinTarget=troop;
      if(b.twinFlip){
        var altBest=null,altD=1e9;
        battle.troops.forEach(function(o){
          if(o===troop||!validTarget(o))return;
          var d=Math.hypot(o.x-c.x,o.z-c.z);
          if(d<altD){altD=d;altBest=o;}
        });
        if(altBest)twinTarget=altBest;
      }
      SFX.arrow();
      var twinFrom=new THREE.Vector3(c.x+Math.cos(b.headYaw||0)*twinOff,fromY,
        c.z-Math.sin(b.headYaw||0)*twinOff);
      (function(tt){
        shoot(twinFrom,new THREE.Vector3(tt.x,0.8+(tt.flyY||0),tt.z),0xff8fb8,0.11,0.5,
          Math.max(0.24,Math.min(0.5,distT/16)),
          function(){damageTroop(tt,dmg,src);
            burst(tt.x,0.85+(tt.flyY||0),tt.z,0xffc2da,5,1.3,1.7);},
          function(){return tt.dead?null:new THREE.Vector3(tt.x,0.8+(tt.flyY||0),tt.z);},
          {arrow:true,trail:0xffc2da});
      })(twinTarget);
    }else if(b.type==="ricochet"){
      SFX.ricochet();muzzleFlash(from.x,from.y,from.z,0x7bf0e2);
      burst(from.x,from.y,from.z,0x7bf0e2,7,1.6,1.6);
      shoot(from,new THREE.Vector3(troop.x,0.65,troop.z),0x19d3c5,0.24,0.9,
        Math.max(0.26,Math.min(0.5,distT/15)),
        function(){
          var ix=troop.x,iz=troop.z;
          burst(ix,0.7,iz,0x7bf0e2,13,2.4,2.8);
          flashAt(ix,0.8,iz,0x7bf0e2,2.6,0.2);
          shockRing(ix,iz,0x19d3c5,1.5);
          damageTroop(troop,dmg,src);
          /* bounce to the nearest second ground troop */
          var bounce=null,bounceD=2.6;
          battle.troops.forEach(function(o){
            if(o===troop||o.dead||o.flyY||o.deployT>0)return;
            var d=Math.hypot(o.x-ix,o.z-iz);
            if(d<bounceD){bounceD=d;bounce=o;}
          });
          if(bounce){
            makeArc(new THREE.Vector3(ix,0.9,iz),new THREE.Vector3(bounce.x,0.8,bounce.z));
            burst(bounce.x,0.8,bounce.z,0x7bf0e2,11,2.2,2.6);
            showFloatText(bounce.x,2.0,bounce.z,"RICOCHET!","#7bf0e2",18);
            damageTroop(bounce,Math.round(dmg*0.55),src);
          }
        },
        function(){return troop.dead?null:new THREE.Vector3(troop.x,0.65,troop.z);},
        {trail:0x7bf0e2,glow:true});
    }else if(b.type==="multiGear"){
      b.gearCycle=(b.gearCycle||0)+1;
      if(b.gearCycle%2===1){
        /* cannon shell: splash vs ground groups */
        SFX.cannon();SFX.gear();muzzleFlash(from.x,from.y,from.z,0xffc98a);
        burst(from.x,from.y,from.z,0xffc98a,7,1.6,1.6);
        shoot(from,new THREE.Vector3(troop.x,0.6,troop.z),0x33334d,0.25,1.3,
          Math.max(0.3,Math.min(0.55,distT/14)),
          function(){
            var ix=troop.x,iz=troop.z;
            burst(ix,0.75,iz,0xff8a5c,18,2.8,3.4);
            dustBurst(ix,iz,10,false);
            flashAt(ix,0.85,iz,0xffc98a,3.2,0.22);
            shockRing(ix,iz,0xff8a5c,ds.splash);
            battle.troops.slice().forEach(function(o){
              if(!o.dead&&!o.flyY&&Math.hypot(o.x-ix,o.z-iz)<ds.splash)
                damageTroop(o,o===troop?dmg:Math.round(dmg*0.75),src);
            });
          },
          function(){return troop.dead?null:new THREE.Vector3(troop.x,0.6,troop.z);},
          {trail:0xffc98a});
      }else{
        /* crossbow burst: 3 quick arrows, ground + air — the crossbow half
           prefers flying troops in range, like a merged archer tower */
        SFX.crossbow();SFX.gear();muzzleFlash(from.x,from.y,from.z,0x19d3c5);
        var arrowTarget=troop,arrowD=1e9;
        battle.troops.forEach(function(o){
          if(!o.flyY||!validTarget(o))return;
          var d=Math.hypot(o.x-c.x,o.z-c.z);
          if(d<arrowD){arrowD=d;arrowTarget=o;}
        });
        for(var mgi=0;mgi<3;mgi++){
          (function(delay,at){
            queueDelayedShot(delay,function(){
              if(!battle||battle.over||at.dead)return;
              shoot(from.clone(),new THREE.Vector3(at.x,0.8+(at.flyY||0),at.z),0x19d3c5,0.11,0.3,
                Math.max(0.2,Math.min(0.45,distT/18)),
                function(){damageTroop(at,Math.round(dmg*0.45),src);
                  burst(at.x,0.85+(at.flyY||0),at.z,0x7bf0e2,5,1.4,1.8);},
                function(){return at.dead?null:new THREE.Vector3(at.x,0.8+(at.flyY||0),at.z);},
                {arrow:true,trail:0x7bf0e2});
            });
          })(mgi*0.11,arrowTarget);
        }
      }
    }else if(b.type==="stormWizard"){
      SFX.storm();muzzleFlash(from.x,from.y,from.z,0xffd21c);
      var stormTargets=[troop],stormFall=[1,0.65,0.45];
      while(stormTargets.length<ds.chain){
        var slast=stormTargets[stormTargets.length-1],snext=null,snextD=3.0;
        battle.troops.forEach(function(o){
          if(o.dead||o.deployT>0||stormTargets.indexOf(o)>=0)return;
          var d=Math.hypot(o.x-slast.x,o.z-slast.z);
          if(d<snextD){snextD=d;snext=o;}
        });
        if(!snext)break;
        stormTargets.push(snext);
      }
      var stormFrom=from;
      stormTargets.forEach(function(ct,i){
        var to=new THREE.Vector3(ct.x,0.85+(ct.flyY||0),ct.z);
        makeArc(stormFrom,to);
        var sdmg=Math.round(dmg*stormFall[i]);
        burst(ct.x,0.9+(ct.flyY||0),ct.z,0xffd21c,15,2.7,3.1);
        flashAt(ct.x,1+(ct.flyY||0),ct.z,0xffe97a,3.1,0.2);
        shockRing(ct.x,ct.z,0xffd21c,ds.splash,0.14+(ct.flyY||0));
        battle.troops.slice().forEach(function(o){
          if(!o.dead&&Math.hypot(o.x-ct.x,o.z-ct.z)<ds.splash)
            damageTroop(o,o===ct?sdmg:Math.round(sdmg*0.6),src);
        });
        stormFrom=to;
      });
    }else if(b.type==="firecracker"){
      SFX.firecracker();muzzleFlash(from.x,from.y,from.z,0xffc21c);
      var fcTargets=battle.troops.filter(function(o){return validTarget(o);})
        .sort(function(a2,b2){return Math.hypot(a2.x-c.x,a2.z-c.z)-Math.hypot(b2.x-c.x,b2.z-c.z);})
        .slice(0,4);
      if(!fcTargets.length)fcTargets=[troop];
      while(fcTargets.length<4)fcTargets.push(fcTargets[fcTargets.length-1]);
      fcTargets.forEach(function(ft,i){
        var fcol=i%2?0xffc21c:0xf0442e;
        (function(target,delay,col){
          queueDelayedShot(delay,function(){
            if(!battle||battle.over)return;
            shoot(from.clone(),new THREE.Vector3(target.x,0.85+(target.flyY||0),target.z),
              col,0.17,1.15,Math.max(0.34,Math.min(0.62,distT/13)),
              function(){
                var ix=target.x,iz=target.z,iy=0.9+(target.flyY||0);
                burst(ix,iy,iz,col,19,3.1,3.2);
                burst(ix,iy,iz,0xffe97a,9,2.2,2.4);
                flashAt(ix,iy,iz,col,3.4,0.22);
                shockRing(ix,iz,col,ds.splash,0.14+(target.flyY||0));
                battle.troops.slice().forEach(function(o){
                  if(!o.dead&&o.flyY&&Math.hypot(o.x-ix,o.z-iz)<ds.splash)
                    damageTroop(o,o===target?dmg:Math.round(dmg*0.65),src);
                });
              },
              function(){return target.dead?null:new THREE.Vector3(target.x,0.85+(target.flyY||0),target.z);},
              {trail:col,glow:true});
          });
        })(ft,i*0.095,fcol);
      });
    }else if(b.type==="revengeTower"){
      SFX.revenge();muzzleFlash(from.x,from.y,from.z,0xff2b3a);
      shoot(from,aimPoint(),0xff2b3a,0.2,0.35,Math.max(0.24,Math.min(0.48,distT/17)),
        function(){
          damageTroop(troop,dmg,src);
          burst(troop.x,0.9+(troop.flyY||0),troop.z,0xff2b3a,11,2.1,2.5);
          if((b.revengeStacks||0)>=3&&Math.random()<0.35)
            showFloatText(troop.x,2.2+(troop.flyY||0),troop.z,
              "REVENGE x"+revengeMul(b.revengeStacks).toFixed(2)+"!","#ff8a8a",18);
        },trackFn,{trail:0xff2b3a,glow:true});
    }else if(b.type==="craftStation"&&ds.crafted==="heroHunter"){
      var heroBonus=isHeroKind(troop.kind)?CRAFTED.heroHunter.heroMul:
        troop.kind==="ram"?1.5:1;
      var huntDmg=Math.round(dmg*heroBonus);
      SFX.crossbow();muzzleFlash(from.x,from.y,from.z,0xff2b6e);
      shoot(from,aimPoint(),0xff2b6e,0.13,0.22,Math.max(0.22,Math.min(0.45,distT/20)),
        function(){
          damageTroop(troop,huntDmg,"heroHunter");
          burst(troop.x,0.9+(troop.flyY||0),troop.z,0xff2b6e,13,2.3,2.7);
          flashAt(troop.x,1+(troop.flyY||0),troop.z,0xff2b6e,3,0.2);
          if(heroBonus>1)showFloatText(troop.x,2.4+(troop.flyY||0),troop.z,
            "HERO HUNTER -"+huntDmg+"!","#ff8fb8",19);
        },trackFn,{arrow:true,trail:0xff2b6e});
    }else if(b.type==="craftStation"&&ds.crafted==="hotCandle"){
      SFX.flame();muzzleFlash(from.x,from.y,from.z,0xff8a3c);
      var gc2=groupCenter(1.7,true);
      var htx=gc2.x,htz=gc2.z;
      shoot(from,new THREE.Vector3(htx,0.5,htz),0xff8a3c,0.26,2.6,
        Math.max(0.45,Math.min(0.9,0.4+distT*0.055)),
        function(){
          burst(htx,0.7,htz,0xff8a3c,22,3,3.6);
          flashAt(htx,0.9,htz,0xffc98a,3.6,0.24);
          shockRing(htx,htz,0xff8a3c,1.7);
          scorchDecal(htx,htz,1.9,0x3a1a0a);
          battle.troops.slice().forEach(function(o){
            if(!o.dead&&!o.flyY&&Math.hypot(o.x-htx,o.z-htz)<1.7)
              damageTroop(o,dmg,"hotCandle");
          });
          if(!battle.burnPatches)battle.burnPatches=[];
          battle.burnPatches.push({x:htx,z:htz,r:1.7,t:4,
            dps:Math.round(CRAFTED.hotCandle.patchDps*lvlScale*gMul),fxT:0});
          if(battle.burnPatches.length>8)battle.burnPatches.shift();
        },null,{trail:0xff8a3c,targetRing:0xff6b1a});
    }else if(b.type==="craftStation"&&ds.crafted==="cakeLauncher"){
      SFX.cake();muzzleFlash(from.x,from.y,from.z,0xff8fb8);
      shoot(from,aimPoint(),0xff8fb8,0.28,1.5,Math.max(0.34,Math.min(0.6,distT/14)),
        function(){
          var ix=troop.x,iz=troop.z;
          burst(ix,0.9+(troop.flyY||0),iz,0xffc2da,24,3,3.4);
          burst(ix,0.9+(troop.flyY||0),iz,0xfff3e0,12,2.2,2.6);
          flashAt(ix,1+(troop.flyY||0),iz,0xffc2da,3.6,0.22);
          shockRing(ix,iz,0xff8fb8,ds.splash,0.14+(troop.flyY||0));
          showFloatText(ix,2.2+(troop.flyY||0),iz,"STICKY CAKE!","#ffc2da",18);
          battle.troops.slice().forEach(function(o){
            if(o.dead||Math.hypot(o.x-ix,o.z-iz)>=ds.splash)return;
            o.slowT=Math.max(o.slowT||0,2.5);
            o.slowFactor=Math.min(o.slowFactor||1,0.5);
            damageTroop(o,o===troop?dmg:Math.round(dmg*0.7),"cakeLauncher");
          });
        },trackFn,{trail:0xffc2da,glow:true});
    }else if(b.type==="monolith"){
      SFX.monolith();muzzleFlash(from.x,from.y,from.z,0xff2b6e);
      var monoDmg=Math.round((ds.dmg+0.09*troop.maxHp)*gMul);
      makeBeam(from,new THREE.Vector3(troop.x,0.9+(troop.flyY||0),troop.z),0xff2b6e);
      burst(troop.x,0.95+(troop.flyY||0),troop.z,0xff2b6e,16,2.4,3);
      flashAt(troop.x,1.1+(troop.flyY||0),troop.z,0xff2b6e,3.2,0.22);
      shockRing(troop.x,troop.z,0xff2b6e,1.7,0.14+(troop.flyY||0));
      if(troop.maxHp>=900)showFloatText(troop.x,2.4+(troop.flyY||0),troop.z,
        "-"+monoDmg+" MONOLITH!","#ff8fb8",20);
      damageTroop(troop,monoDmg,src);
    }else{ /* Crystal Tower: fast bolts, ground + air */
      SFX.bolt();muzzleFlash(from.x,from.y,from.z,0x19f0e0);
      shoot(from,aimPoint(),0x19f0e0,0.14,0.25,Math.max(0.22,Math.min(0.45,distT/18)),
        function(){damageTroop(troop,dmg,src);
          burst(troop.x,0.85+(troop.flyY||0),troop.z,0x19f0e0,6,1.6,2);},
        trackFn,{trail:0x19f0e0});
    }
  });

  // building hp bars
  enemyBuildings.forEach(function(b){
    if(b.shakeT>0&&b.mesh&&!b.dead){
      b.shakeT-=dt;
      var bc=buildingCenter(b), amp=0.055*Math.max(0,b.shakeT/0.22);
      b.mesh.position.x=bc.x+(Math.random()-0.5)*2*amp;
      b.mesh.position.z=bc.z+(Math.random()-0.5)*2*amp;
      if(b.shakeT<=0){b.mesh.position.x=bc.x;b.mesh.position.z=bc.z;}
    }
    if(!b.bar||b.dead)return;
    var show=b.hp<b.maxHp;
    b.bar.visible=show;
    if(show){
      b.bar.userData.fg.scale.x=Math.max(0,b.hp/b.maxHp);
      b.bar.userData.fg.material.color.setHex(b.hp/b.maxHp>0.45?0x2ee6a8:b.hp/b.maxHp>0.2?0xffc21c:0xff2b3a);
    }
  });
}
function endBattle(){
  if(!battle||battle.over)return;
  battle.over=true;hideSpellPreview();
  var pct=battle.totalBuildings?battle.destroyed/battle.totalBuildings:0;
  var stars=battleStars();
  if(battle.meta&&battle.meta.kind==="defenseTest"){
    /* practice report: real simulated attack, nothing actually lost */
    var pctN=Math.floor(pct*100);
    var lootGoldLost=Math.round(enemyCfg.lootGold*battle.lootFracGold);
    var lootElixirLost=Math.round(enemyCfg.lootElixir*battle.lootFracElixir);
    var held=pctN<50&&!battle.coreDown;
    /* Revenge Tower memory: a lost defense feeds it, a held defense resets it */
    var revengeNote="";
    if(S.buildings.some(function(b){return b.type==="revengeTower";})){
      if(held){
        if(S.revengeStacks>0)revengeNote=" Revenge Tower stacks reset to 0 — defense held!";
        S.revengeStacks=0;
      }else{
        S.revengeStacks=Math.min(5,(S.revengeStacks||0)+1);
        S.stats.revengePeak=Math.max(S.stats.revengePeak||0,S.revengeStacks);
        revengeNote=" Revenge Tower gained a stack: now "+S.revengeStacks+"/5 (+"+
          Math.round((revengeMul(S.revengeStacks)-1)*100)+"% damage). Win a defense test to reset it.";
      }
    }
    var note=held?"Defense held! Your layout is working.":
      battle.coreDown?"The Crystal Core fell — protect the center with more walls and towers in EDIT mode!":
      "The enemy broke in — move walls, traps and defenses to cover your storages in EDIT mode!";
    /* shield after a hard defense, like ranked play: 8h if Core fell, 4h if 50%+ */
    if(!held)S.shieldUntil=Date.now()+(battle.coreDown?8:4)*3600*1000;
    onBattleLog("Defense","Simulated attacker",stars,pct,0);
    S.defenseLog.unshift({when:new Date().toLocaleString("en-IN"),pct:pctN,
      stars:stars,power:defensePower(),note:note});
    S.defenseLog=S.defenseLog.slice(0,12);
    /* rearm triggered traps: small gold cost, auto-paid */
    var rearmCost=0;
    (battle.trapsTriggered||[]).forEach(function(tr){rearmCost+=trapRearmCost(tr.type,tr.level);});
    var rearmPaid=Math.min(rearmCost,Math.max(0,S.gold));
    if(rearmPaid>0)S.gold-=rearmPaid;
    saveGame();refreshHUD();
    refreshHeroAbilityBar();
    var srcNames={guard:"Queen + Camp Guards",bomb:"Petal Bombs",spring:"Spring Traps",
      crystalTrap:"Crystal Traps",skyMine:"Sky Mines",
      heroHunter:"Hero Hunter (crafted)",hotCandle:"Hot Candle (crafted)",
      cakeLauncher:"Cake Launcher (crafted)"};
    var rows=Object.keys(battle.defDmg).map(function(k){
      return {name:srcNames[k]||(TYPES[k]?TYPES[k].name:k),dmg:Math.round(battle.defDmg[k])};
    }).sort(function(a,b2){return b2.dmg-a.dmg;}).slice(0,5);
    var defRows=rows.length?rows.map(function(r){
      return '<div class="campRow"><div class="info"><b>'+r.name+'</b>'+
        "<small>"+fmt(r.dmg)+" damage dealt</small></div></div>";}).join("")
      :"<p class='sub'>Your defenses dealt no damage — build Cannons and Crystal Towers in BUILD!</p>";
    var starHtml2=[0,1,2].map(function(i){
      return '<span class="'+(i<stars?"on":"")+'">★</span>';}).join("");
    showModal(
      "<h2>"+(held?"🛡 DEFENSE HELD!":"🛡 DEFENSE TEST RESULT")+"</h2>"+
      "<p class='sub'>Simulated army vs your layout · "+pctN+"% destruction · "+
      battle.destroyed+"/"+battle.totalBuildings+" buildings destroyed"+
      (battle.coreDown?" · Crystal Core destroyed!":" · Crystal Core survived")+"</p>"+
      '<div id="resultStars">'+starHtml2+"</div>"+
      '<div class="lootRows">'+
        '<div class="lootBox"><b style="color:#ffd76e">'+fmt(lootGoldLost)+'</b><span>GOLD AT RISK</span></div>'+
        '<div class="lootBox"><b style="color:#ff8fd0">'+fmt(lootElixirLost)+'</b><span>ELIXIR AT RISK</span></div>'+
        '<div class="lootBox"><b style="color:#7bf0e2">'+battle.trapHits+'</b><span>TRAPS TRIGGERED</span></div>'+
      "</div>"+
      "<p class='sub'>Practice only — <b>no loot was actually lost</b>. Queen + camp guards: "+
      battle.guardsSpawned+" fought, "+battle.killsByGuards+" attackers stopped, "+
      battle.guardsLost+" guards fell."+
      (rearmCost>0?" Traps rearmed for <b>"+fmt(rearmPaid)+" gold</b>"+(rearmPaid<rearmCost?" (not enough gold for full rearm: "+fmt(rearmCost)+")":"")+".":"")+"</p>"+
      "<h2 style='font-size:17px;text-align:left'>Top defenses</h2>"+defRows+
      "<p class='sub'>"+note+revengeNote+"</p>"+
      '<button class="bigBtn" id="returnHome">Return Home</button>',held?"victory":"defeat");
    if(held){SFX.win();confetti();playVoice("victory",true);}
    else{SFX.lose();playVoice("defeat",true);}
    $("returnHome").addEventListener("click",returnHome);
    return;
  }
  var ravenMul=(battle.ravenDeployed?1.12:1)*
    (battle.raidBoosts?battle.raidBoosts.lootMul||1:1); /* Raven + Loot Snack */
  var lootGold=Math.round(enemyCfg.lootGold*battle.lootFracGold*ravenMul),
      lootElixir=Math.round(enemyCfg.lootElixir*battle.lootFracElixir*ravenMul),
      lootDark=Math.round((enemyCfg.lootDark||0)*(battle.lootFracDark||0)*ravenMul);
  var gotGold=gain("gold",lootGold), gotElixir=gain("elixir",lootElixir),
      gotDark=lootDark>0?gain("dark",lootDark):0;
  var isCampaign=battle.meta&&battle.meta.kind==="campaign";
  /* Raid Medals + hero ores from stars */
  var medalGain=0,oreGain={petal:0,moon:0,star:0},sparkGain=0;
  if(stars>0){
    medalGain=isCampaign?stars*4+(stars===3?6:0):stars*5+leagueIndex(S.trophies)*2+(enemyIdx===2?4:0);
    oreGain.petal=isCampaign?stars*2+Math.floor(enemyIdx/3):stars*3+enemyIdx*2;
    oreGain.moon=isCampaign?(enemyIdx>=7&&stars>=2?2:stars>=2?1:0):(stars>=2?enemyIdx+1:0);
    oreGain.star=stars===3&&((isCampaign&&enemyIdx>=12)||(!isCampaign&&enemyIdx===2))?1:0;
    /* Spark Stones: crafting currency from battle stars */
    sparkGain=stars*6+(isCampaign?(enemyIdx>=10?8:enemyIdx>=5?4:0):(enemyIdx===2?8:enemyIdx===1?4:0));
    grantMedals(medalGain);grantOres(oreGain.petal,oreGain.moon,oreGain.star);
    grantSpark(sparkGain);
  }
  S.stats.darkLooted=(S.stats.darkLooted||0)+gotDark;
  var capitalGoldGain=stars>0?120+stars*80+Math.floor((gotGold+gotElixir)/25):0;
  if(capitalGoldGain>0)grantCapitalGold(capitalGoldGain,"home raid");
  var trophyDelta=isCampaign?0:(stars===0?-9:Math.round(enemyCfg.trophies*(0.4+0.3*stars)));
  S.trophies=Math.max(0,S.trophies+trophyDelta);
  S.xp+=stars*18+Math.round(pct*20);
  S.stats.raids++;if(stars>0)S.stats.wins++;
  var raidSnack=null;
  if(stars>=3){
    S.stats.threeStars=(S.stats.threeStars||0)+1;
    raidSnack=SNACK_POOL[(S.stats.threeStars-1)%SNACK_POOL.length];
    grantItem(raidSnack,1,"3-star raid");
  }
  S.stats.starsTotal+=stars;
  S.stats.lootStolen+=gotGold+gotElixir;
  dailyProgress("stars",stars);
  if(stars>0)dailyProgress("win",1);
  dailyProgress("defenses",battle.defDestroyed||0);
  dailyProgress("loot",gotGold+gotElixir);
  var leagueAwarded=checkLeagueTier();
  if(isCampaign){
    if(stars>(S.campaignStars[enemyIdx]||0))S.campaignStars[enemyIdx]=stars;
    onStoryBattleEnd(enemyIdx,stars);
  }else if(stars>(S.starsWon[enemyIdx]||0))S.starsWon[enemyIdx]=stars;
  onBattleLog(isCampaign?"Story":"Match",enemyCfg.name,stars,pct,lootGold+lootElixir);
  if(!isCampaign&&battle.meta&&battle.meta.war)onWarBattleEnd(stars); /* only real war attacks count */
  refreshHeroAbilityBar();
  $("battleTimer").className="";
  saveGame();checkAchievements();
  refreshHUD();
  var title=stars===3?"PERFECT VICTORY!":stars>0?"VICTORY!":"DEFEAT";
  var tips=["Try a different army — Golem in front, Archers and Queen behind!",
    "Try a different army — the Dragon flies over walls, but watch the Sky Cannon.",
    "Try a different army — save the Bolt spell for clustered defenses.",
    "Try a different army — deploy from one corner so troops stay together."];
  var overflow=(lootGold-gotGold)+(lootElixir-gotElixir)+(lootDark-gotDark);
  var msg=overflow>0?"⚠ Storage full — "+fmt(overflow)+" loot could not fit! Build or upgrade your Gold Vault / Elixir Tank in BUILD.":
          leagueAwarded.length?"🏆 New league: "+leagueAwarded[leagueAwarded.length-1].name+"! Season chest claimed, raid loot bonus increased.":
          (isCampaign&&stars>0&&enemyIdx<29)?"Story level conquered! Next level unlocked 🗺":
          (isCampaign&&stars>0&&enemyIdx>=29)?"👑 Final story level conquered — you rule the Aoi Sky Throne!":
          stars===3?(battle.lootFracGold<0.99?"Total wipeout! The Crystal Vault protected a little loot, but you are a legend, Mrzyro!":"Total wipeout! You are a legend, Mrzyro!"):
          battle.raidBoosts&&battle.raidBoosts.lootMul>1&&stars>0?"🍪 Loot Snack: +25% raid loot!":
          battle.ravenDeployed&&stars>0?"🐦‍⬛ Greedy Raven stole +12% extra loot!":
          stars===2?"Great attack! A little more for 3 stars.":
          stars===1?"Victory! Next time, destroy the Crystal Core too.":
          tips[Math.floor(Math.random()*tips.length)];
  var starHtml=[0,1,2].map(function(i){return '<span class="'+(i<stars?"on":"")+'">★</span>';}).join("");
  showModal(
    "<h2>"+title+"</h2><p class='sub'>"+enemyCfg.name+" · "+Math.floor(pct*100)+"% destruction</p>"+
    '<div id="resultStars">'+starHtml+"</div>"+
    '<div class="lootRows">'+
      '<div class="lootBox"><b id="tallyGold" style="color:#ffd76e">+0</b><span>GOLD LOOT</span></div>'+
      '<div class="lootBox"><b id="tallyElixir" style="color:#ff8fd0">+0</b><span>ELIXIR LOOT</span></div>'+
      '<div class="lootBox"><b style="color:'+(trophyDelta>=0?"#ffd76e":"#ff8a8a")+'">'+(trophyDelta>=0?"+":"")+trophyDelta+'</b><span>TROPHIES</span></div>'+
      (lootDark>0?'<div class="lootBox"><b style="color:#d9b8ff">+'+fmt(gotDark)+'</b><span>DARK CRYSTAL</span></div>':"")+
      (medalGain>0?'<div class="lootBox"><b style="color:#ffd76e">+'+medalGain+' 🏅</b><span>RAID MEDALS</span></div>':"")+
      (sparkGain>0?'<div class="lootBox"><b style="color:#7bf0e2">+'+sparkGain+' ✦</b><span>SPARK STONES</span></div>':"")+
      (capitalGoldGain>0?'<div class="lootBox"><b style="color:#ffe97a">+'+fmt(capitalGoldGain)+' 🏰</b><span>CAPITAL GOLD</span></div>':"")+
    "</div>"+
    (stars>0?"<p class='sub'>Hero ores: +"+oreGain.petal+" 🌸 Petal"+(oreGain.moon?" · +"+oreGain.moon+" 🌙 Moon":"")+
      (oreGain.star?" · +"+oreGain.star+" ⭐ Star":"")+" — spend ores at the Crystal Blacksmith, medals in the Medal Shop"+
      (sparkGain>0?", Spark Stones at the Crafting Station (Core Lv 6)":"")+".</p>":"")+
    "<p class='sub'>"+msg+(raidSnack?"<br>🎁 3-star gift: +1 "+MAGIC_ITEMS[raidSnack].icon+" <b>"+MAGIC_ITEMS[raidSnack].name+"</b> in your 🎒 BAG!":"")+"</p>"+
    '<button class="bigBtn" id="returnHome">Return Home</button>',
    stars>0?"victory":"defeat"
  );
  if(stars>0){SFX.win();confetti();setTimeout(confetti,650);playVoice("victory",true);}
  else{SFX.lose();playVoice("defeat",true);}
  /* loot tally counts up, stars land one by one (CSS delays) */
  (function(){
    var t0=performance.now();
    function tally(){
      var k=Math.min(1,(performance.now()-t0)/1150);
      var e=1-Math.pow(1-k,3);
      var gEl=$("tallyGold"),eEl=$("tallyElixir");
      if(!gEl||!eEl)return;
      gEl.textContent="+"+fmt(gotGold*e);
      eEl.textContent="+"+fmt(gotElixir*e);
      if(k<1)requestAnimationFrame(tally);
      else{popEl(gEl,"counting");popEl(eEl,"counting");if(gotGold+gotElixir>0)SFX.coin();}
    }
    setTimeout(tally,stars>0?420:120);
  })();
  $("returnHome").addEventListener("click",returnHome);
}
function returnHome(){
  hideModal();
  mode="home";battle=null;enemyBuildings=[];
  updateMusicTrack(); /* back to village theme */
  $("battleHud").style.display="none";
  $("deployBar").style.display="none";
  $("deployHint").style.display="none";
  refreshHeroAbilityBar();
  $("homeBar").style.display="flex";
  $("hudTop").style.display="flex";
  camTarget.set(0.8,0,3.2);
  camDist=homeDist();camVel.x=0;camVel.z=0;camAnim=null;lastTap=null;
  buildWorld();refreshHUD();showTutorial();saveGame();
  SFX.tap();
  checkDailyReward();
  if(tutorialStep>=TUTORIAL.length)setTimeout(checkAchievements,600);
}

