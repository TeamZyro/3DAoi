/* Aoi Kingdom — Main render/update loop
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ============================== MAIN LOOP ============================== */
var perfNow=0,lastT=performance.now(),fpsAcc=0,fpsN=0,fpsChecked=false,frameN=0,lastRawDt=0.016;
var frameMsEma=16.7,renderMsEma=0,goodWindows=0,renderedFrames=0;
var troopLodOn=false;
var errBoxEl=null; /* cached: getElementById every frame was pure waste */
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
      if(fpsAcc>=2.5){
        var avgDt=fpsAcc/Math.max(1,fpsN);
        if(avgDt>0.03&&qualityStep<3){
          /* severe lag: jump two steps so relief lands in seconds, not
             after several windows of slideshow */
          qualityStep=Math.min(3,qualityStep+(avgDt>0.05?2:1));
          goodWindows=0;applyQuality();
        }
        else if(avgDt<0.0185&&qualityStep>(batterySaver?2:0)){goodWindows++;
          if(goodWindows>=2){qualityStep--;goodWindows=0;applyQuality();}}
        else goodWindows=0;
        fpsAcc=0;fpsN=0;
      }
    }
    frameN++;
    /* shadow map is static between layout changes (build/batch/move/death
       set needsUpdate themselves) — no periodic full shadow re-render,
       which was a visible hitch every ~4s on phones */
    applyTheme(lastRawDt,false);
    updateScatterLOD();
    if(shake>0)shake=Math.max(0,shake-dt*1.6);
    updateCameraFX(dt);
    applyCamera();
    /* birds: circling flight, flapping wings, gentle bobbing */
    for(var bi=0;bi<birds.length;bi++){var bird=birds[bi];
      var u=bird.userData;
      bird.visible=qualityMode!=="low"&&!(qualityStep>=2&&bi>0)&&nightFactor<0.65;
      if(!bird.visible)continue;
      var ang=u.phase+perfNow*u.speed;
      var dir=u.speed>=0?1:-1;
      bird.position.set(Math.cos(ang)*u.radius,
        u.height+Math.sin(perfNow*1.4+u.phase*3)*0.55,
        Math.sin(ang)*u.radius);
      bird.rotation.y=Math.atan2(-Math.sin(ang)*dir,Math.cos(ang)*dir);
      bird.rotation.z=dir*0.22;
      var flap=Math.sin(perfNow*10.5+u.phase*4)*0.72;
      u.wingL.rotation.z=flap;u.wingR.rotation.z=-flap;
    }
    if(daisGlowMesh&&mode==="home"){
      var dg=1.85+Math.sin(perfNow*2.4)*0.3;
      daisGlowMesh.scale.set(dg,dg,1);
      daisGlowMesh.material.opacity=0.34+Math.sin(perfNow*2.4)*0.1;
    }
    // clouds / islands drift (alternate frames when quality shed)
    if(qualityStep<1||frameN%2===0)for(var ci=0;ci<clouds.length;ci++){var c=clouds[ci];
      c.userData.ang+=c.userData.speed*dt;
      c.position.x=Math.cos(c.userData.ang)*c.userData.dist;
      c.position.z=Math.sin(c.userData.ang)*c.userData.dist;
      c.position.y=c.userData.y+Math.sin(perfNow*0.5+c.userData.bob)*0.45;
    }
    // sakura petals fall; a breeze gust sweeps through every ~16s
    if(petals&&petals.visible&&(qualityStep<1||frameN%2===0)){
      var gustPhase=perfNow%16;
      var gust=gustPhase<3?Math.sin(gustPhase/3*Math.PI)*2.4:0;
      var pos=petals.geometry.attributes.position,pa=pos.array;
      for(var i=0;i<petalData.length;i++){var o3=i*3;
        var y=pa[o3+1]-petalData[i].s*dt*(1+gust*0.22);
        if(y<0.1)y=8.5;
        pa[o3+1]=y;
        var px=pa[o3]+(Math.sin(perfNow*1.6+petalData[i].ph)*0.55+gust)*dt;
        var pz=pa[o3+2]+(Math.cos(perfNow*1.25+petalData[i].ph)*0.4+gust*0.45)*dt;
        if(px>31)px=-31;if(px<-31)px=31;
        if(pz>31)pz=-31;if(pz<-31)pz=31;
        pa[o3]=px;pa[o3+2]=pz;
      }
      pos.needsUpdate=true;
    }
    // fireflies wander and blink at night
    if(fireflies&&fireflies.visible&&(qualityStep<1||frameN%2===0)){
      var ffPos=fireflies.geometry.attributes.position,ffa=ffPos.array;
      for(var ffi2=0;ffi2<fireflyData.length;ffi2++){
        var fd=fireflyData[ffi2],fo3=ffi2*3;
        ffa[fo3]=fd.x+Math.sin(perfNow*fd.sp+fd.ph)*1.6;
        ffa[fo3+1]=fd.y+Math.sin(perfNow*fd.sp*1.7+fd.ph*2)*0.45;
        ffa[fo3+2]=fd.z+Math.cos(perfNow*fd.sp*0.8+fd.ph)*1.6;
      }
      ffPos.needsUpdate=true;
      fireflies.material.opacity=nightFactor*(0.62+0.34*Math.sin(perfNow*2.6));
    }
    // enemy village idle in attack too (banners, bubbles, guards, glows)
    if(mode==="attack"){
      /* half the enemy idle anims per frame, alternating — same look,
         half the CPU in the heaviest scene */
      for(var ebi=0;ebi<enemyBuildings.length;ebi++){var eb2=enemyBuildings[ebi];
        if(eb2.dead||!eb2.mesh)continue;
        if((frameN+eb2.id)%2===0)animateBuildingIdle(eb2,dt*2);
      }
    }
    for(var wi=0;wi<waterfalls.length;wi++){var w=waterfalls[wi];if(w.material.map)w.material.map.offset.y-=dt*0.85;}
    for(var fmi=0;fmi<waterfallFoam.length;fmi++){var fm=waterfallFoam[fmi];
      if(fm.isSprite){
        fm.material.opacity=(fm.userData.baseOp||0.5)*
          (0.75+0.35*Math.sin(perfNow*2.2+fm.userData.ph));
      }else{
        fm.position.y=fm.userData.baseY+Math.sin(perfNow*3.1+fm.userData.ph)*0.09;
        var fsc=1+Math.sin(perfNow*4.3+fm.userData.ph)*0.14;
        fm.scale.set(fsc,fsc*0.85,fsc);
      }
    }
    if(typeof mergedCanopy!=="undefined"&&mergedCanopy){
      /* merged tree canopies sway as one gentle breeze (per-tree sway
         traded for ~20 draw calls; amplitude is centimetres) */
      mergedCanopy.rotation.z=Math.sin(perfNow*1.1)*0.0035;
      mergedCanopy.rotation.x=Math.cos(perfNow*0.9)*0.0025;
    }
    updateSmokePoints();
    var _blds=currentBuildings();
    for(var bwi=0;bwi<_blds.length;bwi++){var b=_blds[bwi];
      if(b.water){
        b.water.material.emissiveIntensity=0.34+Math.sin(perfNow*2.4+b.id)*0.16;
        if(b.water.material.map){
          b.water.material.map.offset.x=Math.sin(perfNow*0.22+b.id)*0.05;
          b.water.material.map.offset.y=(perfNow*0.035+b.id*0.13)%1;
        }
      }
    }
    updateHomeSim(dt);
    if(mode==="attack")updateBattle(dt);
    updateFx(dt);
    updateBlobShadows();
    /* raid LOD: at battle zoom troops are ~30px tall — hair-back and
       cape meshes hide (silhouette unchanged), zooming in restores */
    var wantLod=camDist>=(mode==="attack"?38:36);
    if(wantLod!==troopLodOn){
      troopLodOn=wantLod;
      /* small animated extras (banners/flags/ripples) are sub-pixel at
         village zoom: hide them there, restore on zoom-in */
      worldGroup.traverse(function(o){
        if(o.name==="aBanner"||o.name==="aFlag"||o.name==="aRipple")
          o.visible=!wantLod;
      });
      if(mode==="home"){
        /* home figures shed hair-back/cape at village zoom too */
        var figs=campFigures.slice();
        for(var vi=0;vi<villagers.length;vi++)figs.push(villagers[vi].mesh);
        for(var gi=0;gi<patrolGuards.length;gi++)figs.push(patrolGuards[gi].mesh);
        if(homeHero)figs.push(homeHero);
        if(homeWarden)figs.push(homeWarden);
        for(var fi=0;fi<figs.length;fi++){var f=figs[fi];
          var hb=f.userData&&f.userData.hairBack||f.getObjectByName("hairBack");
          if(hb)hb.visible=!wantLod;
          var cp=f.userData&&f.userData.cape||f.getObjectByName("cape");
          if(cp)cp.visible=!wantLod;
        }
      }
      if(battle){
        for(var ti=0;ti<battle.troops.length;ti++){var lp=battle.troops[ti].lodParts||[];
          for(var li=0;li<lp.length;li++)lp[li].visible=!wantLod;}
        var _grds=battle.guards||[];
        for(var gj=0;gj<_grds.length;gj++){var gp=_grds[gj].lodParts||[];
          for(var gl2=0;gl2<gp.length;gl2++)gp[gl2].visible=!wantLod;}
      }
    }
    // billboard bars
    for(var bbi=0;bbi<_blds.length;bbi++){var bb=_blds[bbi];
      if(bb.bar&&bb.bar.visible)bb.bar.quaternion.copy(camera.quaternion);
      if(bb.progBar&&bb.progBar.visible)bb.progBar.quaternion.copy(camera.quaternion);
    }
    if(battle)for(var tbi=0;tbi<battle.troops.length;tbi++){var tr2=battle.troops[tbi];
      if(tr2.bar.visible)tr2.bar.quaternion.copy(camera.quaternion);}
    if(battle&&battle.guards)for(var gbi=0;gbi<battle.guards.length;gbi++){var gg=battle.guards[gbi];
      if(gg.bar.visible)gg.bar.quaternion.copy(camera.quaternion);}
    var _rt0=performance.now();
    renderer.render(scene,camera);renderedFrames++;
    renderMsEma=renderMsEma*0.9+(performance.now()-_rt0)*0.1;
    if(!errBoxEl)errBoxEl=document.getElementById("errBox");
    if(errBoxEl&&errBoxEl.style.display==="block")errBoxEl.style.display="none";
  }catch(err){
    var b=errBoxEl||document.getElementById("errBox");errBoxEl=b;b.style.display="block";
    b.textContent="Oops: "+err.message;
  }
}

