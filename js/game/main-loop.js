/* Aoi Kingdom — Main render/update loop
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ============================== MAIN LOOP ============================== */
var perfNow=0,lastT=performance.now(),fpsAcc=0,fpsN=0,fpsChecked=false,frameN=0,lastRawDt=0.016;
var frameMsEma=16.7,renderMsEma=0,goodWindows=0,renderedFrames=0;
var troopLodOn=false;
function resize(){
  var w=window.innerWidth,h=window.innerHeight;
  renderer.setSize(w,h,false);
  renderer.domElement.style.width=w+"px";
  renderer.domElement.style.height=h+"px";
  camera.aspect=w/h;camera.updateProjectionMatrix();
}
window.addEventListener("resize",resize);
window.addEventListener("orientationchange",function(){setTimeout(resize,60);setTimeout(resize,320);});
if(window.visualViewport)window.visualViewport.addEventListener("resize",resize);
document.addEventListener("gesturestart",function(e){e.preventDefault();});
document.addEventListener("dblclick",function(e){e.preventDefault();});
var lastInteract=performance.now(),lastRenderAt=0;
document.addEventListener("pointerdown",function(){lastInteract=performance.now();},{passive:true});
function animate(){
  requestAnimationFrame(animate);
  try{
    var now=performance.now();
    if(document.hidden){lastT=now;return;} // tab/mini-app hidden: no GPU work
    // battery: idle home village (no touch for 8s) renders at ~30fps, touch resumes full rate
    if(mode==="home"&&!gesture&&!moveSession&&now-lastInteract>8000&&now-lastRenderAt<33)return;
    lastRenderAt=now;
    if(liteGL&&now-lastLiteFrame<140)return; // software GL (audit): ~7fps, main thread stays free
    lastLiteFrame=now;
    lastRawDt=Math.min(0.3,(now-lastT)/1000);
    var dt=Math.min(0.066,lastRawDt);lastT=now;
    if(typeof expeditionOpen!=="undefined"&&expeditionOpen){updateHomeSim(dt);return;}
    perfNow=now/1000;
    if(slowMoT>0){slowMoT-=dt;dt*=0.32;} /* Core shatter slow-mo */
    // frame-time stats for perf reporting (active frames only)
    var rawMs=Math.min(100,lastRawDt*1000);
    frameMsEma=frameMsEma*0.92+rawMs*0.08;
    // adaptive quality (AUTO): sustained slow ACTIVE frames -> shed effects
    // first (particles/shadows/petals), resolution last with a 1.5 floor.
    // Idle 30fps cap and hidden/lite frames never count as "slow", and
    // quality steps back up after sustained smooth windows.
    if(qualityMode==="auto"&&!liteGL&&lastRawDt>0){fpsAcc+=Math.min(0.1,lastRawDt);fpsN++;
      if(fpsAcc>=5){
        var avgDt=fpsAcc/Math.max(1,fpsN);
        if(avgDt>0.034&&qualityStep<3){qualityStep++;goodWindows=0;applyQuality();}
        else if(avgDt<0.019&&qualityStep>0){goodWindows++;
          if(goodWindows>=3){qualityStep--;goodWindows=0;applyQuality();}}
        else goodWindows=0;
        fpsAcc=0;fpsN=0;
      }
    }
    frameN++; if(frameN%240===0)renderer.shadowMap.needsUpdate=true;
    applyTheme(lastRawDt,false);
    updateScatterLOD();
    if(shake>0)shake=Math.max(0,shake-dt*1.6);
    updateCameraFX(dt);
    applyCamera();
    /* birds: circling flight, flapping wings, gentle bobbing */
    birds.forEach(function(bird,bi){
      var u=bird.userData;
      bird.visible=qualityMode!=="low"&&!(qualityStep>=2&&bi>0)&&nightFactor<0.65;
      if(!bird.visible)return;
      var ang=u.phase+perfNow*u.speed;
      var dir=u.speed>=0?1:-1;
      bird.position.set(Math.cos(ang)*u.radius,
        u.height+Math.sin(perfNow*1.4+u.phase*3)*0.55,
        Math.sin(ang)*u.radius);
      bird.rotation.y=Math.atan2(-Math.sin(ang)*dir,Math.cos(ang)*dir);
      bird.rotation.z=dir*0.22;
      var flap=Math.sin(perfNow*10.5+u.phase*4)*0.72;
      u.wingL.rotation.z=flap;u.wingR.rotation.z=-flap;
    });
    if(daisGlowMesh&&mode==="home"){
      var dg=1.85+Math.sin(perfNow*2.4)*0.3;
      daisGlowMesh.scale.set(dg,dg,1);
      daisGlowMesh.material.opacity=0.34+Math.sin(perfNow*2.4)*0.1;
    }
    // clouds / islands drift
    clouds.forEach(function(c){
      c.userData.ang+=c.userData.speed*dt;
      c.position.x=Math.cos(c.userData.ang)*c.userData.dist;
      c.position.z=Math.sin(c.userData.ang)*c.userData.dist;
      c.position.y=c.userData.y+Math.sin(perfNow*0.5+c.userData.bob)*0.45;
    });
    // sakura petals fall; a breeze gust sweeps through every ~16s
    if(petals&&petals.visible){
      var gustPhase=perfNow%16;
      var gust=gustPhase<3?Math.sin(gustPhase/3*Math.PI)*2.4:0;
      var pos=petals.geometry.attributes.position;
      for(var i=0;i<petalData.length;i++){
        var y=pos.getY(i)-petalData[i].s*dt*(1+gust*0.22);
        if(y<0.1)y=8.5;
        pos.setY(i,y);
        var px=pos.getX(i)+(Math.sin(perfNow*1.6+petalData[i].ph)*0.55+gust)*dt;
        var pz=pos.getZ(i)+(Math.cos(perfNow*1.25+petalData[i].ph)*0.4+gust*0.45)*dt;
        if(px>31)px=-31;if(px<-31)px=31;
        if(pz>31)pz=-31;if(pz<-31)pz=31;
        pos.setX(i,px);pos.setZ(i,pz);
      }
      pos.needsUpdate=true;
    }
    // fireflies wander and blink at night
    if(fireflies&&fireflies.visible){
      var ffPos=fireflies.geometry.attributes.position;
      for(var ffi2=0;ffi2<fireflyData.length;ffi2++){
        var fd=fireflyData[ffi2];
        ffPos.setX(ffi2,fd.x+Math.sin(perfNow*fd.sp+fd.ph)*1.6);
        ffPos.setY(ffi2,fd.y+Math.sin(perfNow*fd.sp*1.7+fd.ph*2)*0.45);
        ffPos.setZ(ffi2,fd.z+Math.cos(perfNow*fd.sp*0.8+fd.ph)*1.6);
      }
      ffPos.needsUpdate=true;
      fireflies.material.opacity=nightFactor*(0.62+0.34*Math.sin(perfNow*2.6));
    }
    // enemy village idle in attack too (banners, bubbles, guards, glows)
    if(mode==="attack"){
      enemyBuildings.forEach(function(b){
        if(b.dead||!b.mesh)return;
        animateBuildingIdle(b,dt);
      });
    }
    waterfalls.forEach(function(w){if(w.material.map)w.material.map.offset.y-=dt*0.85;});
    waterfallFoam.forEach(function(fm){
      if(fm.isSprite){
        fm.material.opacity=(fm.userData.baseOp||0.5)*
          (0.75+0.35*Math.sin(perfNow*2.2+fm.userData.ph));
      }else{
        fm.position.y=fm.userData.baseY+Math.sin(perfNow*3.1+fm.userData.ph)*0.09;
        var fsc=1+Math.sin(perfNow*4.3+fm.userData.ph)*0.14;
        fm.scale.set(fsc,fsc*0.85,fsc);
      }
    });
    updateSmokePoints();
    currentBuildings().forEach(function(b){
      if(b.water){
        b.water.material.emissiveIntensity=0.34+Math.sin(perfNow*2.4+b.id)*0.16;
        if(b.water.material.map){
          b.water.material.map.offset.x=Math.sin(perfNow*0.22+b.id)*0.05;
          b.water.material.map.offset.y=(perfNow*0.035+b.id*0.13)%1;
        }
      }
    });
    updateHomeSim(dt);
    if(mode==="attack")updateBattle(dt);
    updateFx(dt);
    updateBlobShadows();
    /* raid LOD: at battle zoom troops are ~30px tall — hair-back and
       cape meshes hide (silhouette unchanged), zooming in restores */
    var wantLod=mode==="attack"&&camDist>=38;
    if(wantLod!==troopLodOn){
      troopLodOn=wantLod;
      if(battle){
        battle.troops.forEach(function(tr){
          (tr.lodParts||[]).forEach(function(p){p.visible=!wantLod;});});
        (battle.guards||[]).forEach(function(g){
          (g.lodParts||[]).forEach(function(p){p.visible=!wantLod;});});
      }
    }
    // billboard bars
    currentBuildings().forEach(function(b){
      if(b.bar&&b.bar.visible)b.bar.quaternion.copy(camera.quaternion);
      if(b.progBar&&b.progBar.visible)b.progBar.quaternion.copy(camera.quaternion);
    });
    if(battle)battle.troops.forEach(function(tr){if(tr.bar.visible)tr.bar.quaternion.copy(camera.quaternion);});
    if(battle&&battle.guards)battle.guards.forEach(function(g){if(g.bar.visible)g.bar.quaternion.copy(camera.quaternion);});
    var _rt0=performance.now();
    renderer.render(scene,camera);renderedFrames++;
    renderMsEma=renderMsEma*0.9+(performance.now()-_rt0)*0.1;
    var eb=document.getElementById("errBox");if(eb.style.display==="block")eb.style.display="none";
  }catch(err){
    var b=document.getElementById("errBox");b.style.display="block";
    b.textContent="Oops: "+err.message;
  }
}

