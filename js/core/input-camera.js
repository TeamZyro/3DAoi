/* Aoi Kingdom — Touch/mouse input, drag-to-move, camera
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ============================== INPUT ==============================
   CoC-style touch rules (Blueprint Phase A):
   - Normal mode: one-finger drag ANYWHERE (even over buildings) = camera pan.
     Dragging never moves a building.
   - Tap (chhota, kam movement) = select / collect / deploy.
   - Long-press ~350ms on a building = it lifts, then drag = move,
     release = place, bad spot = back to the old spot. A progress ring shows.
   - Edit mode: building drag = move, empty-ground drag = camera.
   - Move-button placement: drag the building / tap a spot / nudge arrows + Confirm.
   - Pinch (2 ungli) = hamesha zoom + pan, midpoint par anchored, move cancel.
   - Camera: 1:1 finger-glue pan, momentum glide, soft kinare, double-tap zoom. */
var pointers=new Map(), gesture=null, wallPainting=false, lastPaintTile="";
var camVel={x:0,z:0}, camAnim=null, lastTap=null, lastPanVel={x:0,z:0,age:0};
var LONG_PRESS_MS=350, TAP_MAX_MS=1000, TAP_SLOP=11;
var raycaster=new THREE.Raycaster();
function pointerGround(cx,cy){
  applyCamera();camera.updateMatrixWorld();
  var nx=(cx/window.innerWidth)*2-1, ny=-(cy/window.innerHeight)*2+1;
  raycaster.setFromCamera(new THREE.Vector2(nx,ny),camera);
  var o=raycaster.ray.origin,d=raycaster.ray.direction;
  if(Math.abs(d.y)<0.0001)return null;
  var t=-o.y/d.y;if(t<0)return null;
  return {x:o.x+d.x*t,z:o.z+d.z*t};
}
function groundTile(cx,cy){
  var p=pointerGround(cx,cy);if(!p)return null;
  return {gx:Math.floor(p.x+GRID/2),gz:Math.floor(p.z+GRID/2),wx:p.x,wz:p.z};
}
function pickBuilding(cx,cy){
  /* Fast pick: footprint tile first (instant), then raycast only nearby tall
     buildings — no whole-village raycast per tap, so tap/long-press
     respond without lag. */
  var tile=groundTile(cx,cy);
  if(tile){
    var atTile=buildingAtTile(tile.gx,tile.gz);
    if(atTile&&!atTile.dead)return atTile;
  }
  applyCamera();camera.updateMatrixWorld();
  var nx=(cx/window.innerWidth)*2-1, ny=-(cy/window.innerHeight)*2+1;
  raycaster.setFromCamera(new THREE.Vector2(nx,ny),camera);
  var meshes=[];
  currentBuildings().forEach(function(b){
    if(!b.mesh||b.dead)return;
    if(tile){
      var c=buildingCenter(b),t=TYPES[b.type];
      if(Math.abs(c.x-tile.wx)>Math.max(t.w,t.h)/2+2.6||
         Math.abs(c.z-tile.wz)>Math.max(t.w,t.h)/2+2.6)return;
    }
    meshes.push(b.mesh);
  });
  var hits=raycaster.intersectObjects(meshes,true);
  if(hits.length){
    var id=hits[0].object.userData.buildingId;
    var found=currentBuildings().filter(function(b){return b.id===id;})[0];
    if(found)return found;
  }
  return null;
}
/* rubber-band edges: resistance beyond the bound */
function softClampTarget(strength){
  var bound=panBound();
  if(camTarget.x>bound)camTarget.x=bound+(camTarget.x-bound)*(1-strength);
  if(camTarget.x<-bound)camTarget.x=-bound+(camTarget.x+bound)*(1-strength);
  if(camTarget.z>bound)camTarget.z=bound+(camTarget.z-bound)*(1-strength);
  if(camTarget.z<-bound)camTarget.z=-bound+(camTarget.z+bound)*(1-strength);
}
/* the ground point under the finger stays glued to it (1:1 pan) */
function panAnchorTo(cx,cy,anchor){
  if(!anchor)return;
  var g=pointerGround(cx,cy);if(!g)return;
  camTarget.x+=anchor.x-g.x;
  camTarget.z+=anchor.z-g.z;
  softClampTarget(0.22);
}
function panByPixels(dx,dy){
  var wpp=2*camDist*Math.tan(camera.fov*Math.PI/360)/Math.max(1,window.innerHeight);
  camTarget.x-=(dx*0.707+dy*0.707/0.617)*wpp;
  camTarget.z-=(-dx*0.707+dy*0.707/0.617)*wpp;
  softClampTarget(0.22);
}
function panBy(dx,dy){panByPixels(dx,dy);}
/* zoom anchored at the finger/cursor point */
function zoomAt(cx,cy,newDist){
  var anchor=pointerGround(cx,cy);
  camDist=clampCamDist(newDist);
  if(anchor){
    var g=pointerGround(cx,cy);
    if(g){camTarget.x+=anchor.x-g.x;camTarget.z+=anchor.z-g.z;}
  }
  softClampTarget(0.3);
}
function animateCamTo(dist,cx,cy){
  camAnim={t0:performance.now(),dur:340,from:camDist,to:clampCamDist(dist),
    cx:cx==null?window.innerWidth/2:cx,cy:cy==null?window.innerHeight/2:cy};
  camVel.x=0;camVel.z=0;
}
function doubleTapZoom(cx,cy){
  var mid=homeDist()*0.92;
  if(camDist>mid)animateCamTo(Math.max(minCamDist(),homeDist()*0.52),cx,cy);
  else animateCamTo(Math.min(maxCamDist(),homeDist()*1.85),cx,cy);
  SFX.tap();
}
function hidePressRing(){$("pressRing").style.display="none";}
function handleTap(cx,cy){
  audio();startMusic();
  if(mode==="attack"){
    var p=pointerGround(cx,cy);
    if(p&&selectedTroop)deployTroop(selectedTroop,p.x,p.z);
    return;
  }
  var tile=groundTile(cx,cy);
  if(moveSession){
    /* tap during placement = move the preview there; Confirm to lock it in */
    var mb=moveSessionBuilding();
    if(tile&&mb){
      var mt=TYPES[mb.type];
      updateMoveSession(tile.gx-Math.floor(mt.w/2),tile.gz-Math.floor(mt.h/2));
      SFX.tap();
    }
    return;
  }
  if(placing||trayPlacing){
    if(tile)placeAt(tile.gx,tile.gz);
    return;
  }
  var b=pickBuilding(cx,cy);
  if(editMode&&typeof editTool!=="undefined"&&editTool==="erase"){
    if(b)eraseBuildingAt(b);else SFX.tap();
    return;
  }
  if(!b&&!editMode){
    var gp=pointerGround(cx,cy);
    if(gp&&Math.hypot(gp.x-QUEEN_DAIS.x,gp.z-QUEEN_DAIS.z)<1.35){openHero();return;}
  }
  if(b){
    if(!editMode&&TYPES[b.type].prod&&b.stored>=12){
      collectFrom(b,cx,cy);
      return;
    }
    selectBuilding(b);
  }else{
    closeInfo();closeSheet();
    selectedRow=null;clearRowHighlight();
    SFX.tap();
  }
}
/* ---------- drag-to-move (long-press / edit mode; walls, rows, deco, traps) ---------- */
function beginDrag(b,cx,cy){
  var tile=groundTile(cx,cy);if(!tile)return false;
  return beginDragAt(b,tile.gx,tile.gz);
}
function beginDragAt(b,gx,gz){
  if(moveSession&&moveSession.id!==b.id)cancelMoveSession(true);
  var ids=[b.id];
  if(b.type==="wall"&&selectedRow&&selectedRow.indexOf(b.id)>=0)ids=selectedRow.slice();
  var orig=ids.map(function(id){
    var o=S.buildings.filter(function(x){return x.id===id;})[0];
    return o?{id:id,x:o.x,z:o.z}:null;}).filter(Boolean);
  if(!orig.length)return false;
  dragState={ids:ids,anchorId:b.id,orig:orig,
    grabDX:gx-b.x,grabDZ:gz-b.z,
    curDX:0,curDZ:0,valid:true,moved:false};
  selectedId=b.id;
  closeSheet();
  $("infoPanel").style.display="none";
  if(ghost)ghost.visible=false;
  ids.forEach(function(id){
    var o=S.buildings.filter(function(x){return x.id===id;})[0];
    if(o)liftMesh(o);
  });
  updateDragTile(gx,gz);
  if(navigator.vibrate)navigator.vibrate(16);
  SFX.pickup();
  return true;
}
function dragTargets(){
  return dragState.orig.map(function(o){
    var b=S.buildings.filter(function(x){return x.id===o.id;})[0];
    return {b:b,x:o.x+dragState.curDX,z:o.z+dragState.curDZ};
  }).filter(function(tg){return !!tg.b;});
}
function updateDrag(cx,cy){
  if(!dragState)return;
  var tile=groundTile(cx,cy);if(!tile)return;
  updateDragTile(tile.gx,tile.gz);
}
function updateDragTile(gx,gz){
  if(!dragState)return;
  var anchor=dragState.orig.filter(function(o){return o.id===dragState.anchorId;})[0];
  var ab=S.buildings.filter(function(x){return x.id===dragState.anchorId;})[0];
  if(!anchor||!ab)return;
  var at=TYPES[ab.type];
  var nx=Math.max(0,Math.min(GRID-at.w,gx-dragState.grabDX));
  var nz=Math.max(0,Math.min(GRID-at.h,gz-dragState.grabDZ));
  dragState.curDX=nx-anchor.x;dragState.curDZ=nz-anchor.z;
  if(dragState.curDX!==0||dragState.curDZ!==0)dragState.moved=true;
  var targets=dragTargets();
  var seen={},ok=true;
  targets.forEach(function(tg){
    if(!canPlace(tg.b.type,tg.x,tg.z,dragState.ids))ok=false;
    var t=TYPES[tg.b.type];
    for(var gx2=tg.x;gx2<tg.x+t.w;gx2++)for(var gz2=tg.z;gz2<tg.z+t.h;gz2++){
      var k=gx2+","+gz2;if(seen[k])ok=false;seen[k]=1;}
  });
  dragState.valid=ok;
  targets.forEach(function(tg){
    var t=TYPES[tg.b.type];
    if(tg.b.mesh)tg.b.mesh.position.set(tg.x-GRID/2+t.w/2,0.55,tg.z-GRID/2+t.h/2);
  });
  if(targets.length===1){
    var tg0=targets[0],t0=TYPES[tg0.b.type];
    showHighlight(tg0.x,tg0.z,t0.w,t0.h,ok);
    showDragShadow(tg0.x,tg0.z,t0.w,t0.h);
    updateSelOverlays(tg0.b,tg0.x,tg0.z);
  }else{
    if(highlight)highlight.visible=false;
    hideDragShadow();
    updateSelOverlays(ab,nx,nz);
    clearRowHighlight();
    targets.forEach(function(tg){
      var m=new THREE.Mesh(new THREE.PlaneGeometry(0.96,0.96),
        new THREE.MeshBasicMaterial({color:ok?0x2ee6a8:0xff2b3a,transparent:true,opacity:0.5,depthWrite:false}));
      m.rotation.x=-Math.PI/2;m.renderOrder=6;
      m.position.set(tg.x-GRID/2+0.5,0.08,tg.z-GRID/2+0.5);
      rowGroup.add(m);
    });
  }
}
function endDrag(silent){
  if(!dragState)return;
  var ds=dragState;dragState=null;
  hideDragShadow();
  var targets=ds.orig.map(function(o){
    var b=S.buildings.filter(function(x){return x.id===o.id;})[0];
    return {b:b,x:o.x+ds.curDX,z:o.z+ds.curDZ,ox:o.x,oz:o.z};
  }).filter(function(tg){return !!tg.b;});
  var changed=ds.moved&&(ds.curDX!==0||ds.curDZ!==0);
  if(ds.valid&&changed){
    /* defer: one batch rebuild for the whole row, not one per wall */
    targets.forEach(function(tg){
      tg.b.x=tg.x;tg.b.z=tg.z;positionOverlays(tg.b);dropMesh(tg.b,true,true);
    });
    if(targets.some(function(tg){return BATCH_TYPES[tg.b.type];}))rebuildStaticBatches();
    S.stats.moves++;
    afterLayoutChange(ds.ids);
    SFX.drop();
    var anchorB=targets.filter(function(tg){return tg.b.id===ds.anchorId;})[0];
    if(anchorB)selectBuilding(anchorB.b);
    if(ds.ids.length>1)showRowHighlight(ds.ids);
    if(!silent)flashToast(ds.ids.length>1?"Wall row moved!":
      TYPES[targets[0].b.type].name+" moved!");
  }else{
    targets.forEach(function(tg){positionOverlays(tg.b);dropMesh(tg.b,false,true);});
    if(targets.some(function(tg){return BATCH_TYPES[tg.b.type];}))rebuildStaticBatches();
    if(changed&&!ds.valid&&!silent){
      SFX.error();
      flashToast("No space there (red) — it went back to its old spot.");
    }
    var ab2=targets.filter(function(tg){return tg.b.id===ds.anchorId;})[0];
    if(ab2&&!changed&&!silent)selectBuilding(ab2.b);
    else if(ab2)updateSelOverlays(ab2.b);
    if(ds.ids.length>1)showRowHighlight(ds.ids);
  }
  if(highlight&&!placing&&!trayPlacing&&!moveSession)highlight.visible=false;
}
function cancelDragSilent(){
  if(!dragState)return;
  dragState.valid=false;dragState.moved=true;
  endDrag(true);
}
/* ---------- camera feel: momentum, zoom animation, edge auto-pan, press ring ---------- */
function updateCameraFX(dt){
  var now=performance.now();
  /* long-press progress + lift */
  if(gesture&&gesture.kind==="maybe"&&gesture.longPress&&gesture.candidate){
    var held=now-gesture.startT;
    var ring=$("pressRing");
    if(held>90&&held<LONG_PRESS_MS){
      ring.style.display="block";
      ring.style.left=gesture.startX+"px";ring.style.top=gesture.startY+"px";
      ring.style.setProperty("--p",Math.round(held/LONG_PRESS_MS*100)+"%");
    }
    if(held>=LONG_PRESS_MS){
      hidePressRing();
      if(beginDrag(gesture.candidate,gesture.startX,gesture.startY)){
        gesture.kind="drag";gesture.moved=true;
        updateDrag(gesture.x,gesture.y);
      }else gesture.longPress=false;
    }
  }
  /* drag near a screen edge = camera auto-pans (for long moves) */
  if(gesture&&(gesture.kind==="drag"||gesture.kind==="session")){
    var ex=0,ey=0,EDGE=54,SPEED=560;
    if(gesture.x<EDGE)ex=(EDGE-gesture.x)/EDGE*SPEED;
    else if(gesture.x>window.innerWidth-EDGE)ex=-(gesture.x-(window.innerWidth-EDGE))/EDGE*SPEED;
    if(gesture.y<EDGE)ey=(EDGE-gesture.y)/EDGE*SPEED;
    else if(gesture.y>window.innerHeight-EDGE)ey=-(gesture.y-(window.innerHeight-EDGE))/EDGE*SPEED;
    if(ex||ey){
      panByPixels(ex*dt,ey*dt);
      if(gesture.kind==="drag")updateDrag(gesture.x,gesture.y);
      else{
        var tile=groundTile(gesture.x,gesture.y);
        if(tile)updateMoveSession(tile.gx-gesture.grabDX,tile.gz-gesture.grabDZ);
      }
    }
  }
  /* double-tap / button zoom animation (anchored) */
  if(camAnim){
    var k=Math.min(1,(now-camAnim.t0)/camAnim.dur);
    var e=1-Math.pow(1-k,3);
    var dist=Math.exp(Math.log(camAnim.from)+(Math.log(camAnim.to)-Math.log(camAnim.from))*e);
    zoomAt(camAnim.cx,camAnim.cy,dist);
    if(k>=1)camAnim=null;
  }
  /* momentum glide + spring back from the edges */
  if(!gesture&&pointers.size===0&&!camAnim){
    if(Math.abs(camVel.x)>0.02||Math.abs(camVel.z)>0.02){
      camTarget.x+=camVel.x*dt;camTarget.z+=camVel.z*dt;
      var decay=Math.exp(-3.4*dt);
      camVel.x*=decay;camVel.z*=decay;
    }else{camVel.x=0;camVel.z=0;}
    var bound=panBound(),pull=1-Math.exp(-7*dt);
    if(camTarget.x>bound){camTarget.x+=(bound-camTarget.x)*pull;camVel.x*=0.6;}
    if(camTarget.x<-bound){camTarget.x+=(-bound-camTarget.x)*pull;camVel.x*=0.6;}
    if(camTarget.z>bound){camTarget.z+=(bound-camTarget.z)*pull;camVel.z*=0.6;}
    if(camTarget.z<-bound){camTarget.z+=(-bound-camTarget.z)*pull;camVel.z*=0.6;}
  }
  /* select ring pulse */
  if(selRing&&selRing.visible){
    var r=(selRing.userData.r||1)*(1+Math.sin(now/1000*5.2)*0.05);
    selRing.scale.set(r,r,1);
    selRing.material.opacity=0.82+Math.sin(now/1000*5.2)*0.18;
  }
  /* building drop pop */
  for(var i=buildingPops.length-1;i>=0;i--){
    var pop=buildingPops[i];pop.t+=dt;
    var pk=Math.min(1,pop.t/0.34);
    var squash=Math.sin(pk*Math.PI);
    pop.mesh.scale.set(pop.base.x*(1+0.07*squash),pop.base.y*(1-0.09*squash),
      pop.base.z*(1+0.07*squash));
    pop.mesh.position.y=Math.sin(pk*Math.PI)*0.16*(1-pk);
    if(pk>=1){pop.mesh.scale.copy(pop.base);pop.mesh.position.y=0;buildingPops.splice(i,1);}
  }
  /* collect count-up */
  if(hudAnim){
    refreshHUD();
    if(now-hudAnim.t0>700){hudAnim=null;refreshHUD();}
  }
}
var el=renderer.domElement;
el.addEventListener("contextmenu",function(e){e.preventDefault();});
function startPinch(){
  var pts=Array.from(pointers.values());
  if(pts.length<2)return;
  cancelDragSilent();
  wallPainting=false;hidePressRing();
  camVel.x=0;camVel.z=0;camAnim=null;
  var midX=(pts[0].x+pts[1].x)/2,midY=(pts[0].y+pts[1].y)/2;
  gesture={kind:"pinch",
    startDist:Math.max(24,Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)),
    startCamDist:camDist,anchor: pointerGround(midX,midY)};
}
el.addEventListener("pointerdown",function(e){
  audio();startMusic();
  try{el.setPointerCapture(e.pointerId);}catch(err){}
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size>=2){startPinch();return;}
  camVel.x=0;camVel.z=0;camAnim=null;
  var now=performance.now();
  gesture={kind:"maybe",id:e.pointerId,startX:e.clientX,startY:e.clientY,
    x:e.clientX,y:e.clientY,startT:now,lastMoveT:now,moved:false,
    candidate:null,longPress:false,editDrag:false,sessionDrag:false,
    grabDX:0,grabDZ:0,velX:0,velZ:0,anchor:pointerGround(e.clientX,e.clientY)};
  if(placing==="wall"||trayPlacing==="wall"){
    var tile=groundTile(e.clientX,e.clientY);
    if(tile&&canPlace("wall",tile.gx,tile.gz)){
      wallPainting=true;lastPaintTile=tile.gx+","+tile.gz;
      gesture.kind="wall";gesture.moved=true;
      placeAt(tile.gx,tile.gz);
    }
    return;
  }
  if(mode!=="home"||placing||trayPlacing)return;
  var b=pickBuilding(e.clientX,e.clientY);
  if(moveSession){
    var mb=moveSessionBuilding();
    var tile2=groundTile(e.clientX,e.clientY);
    var onSession=mb&&((b&&b.id===mb.id)||(tile2&&
      tile2.gx>=moveSession.curX-1&&tile2.gx<moveSession.curX+TYPES[mb.type].w+1&&
      tile2.gz>=moveSession.curZ-1&&tile2.gz<moveSession.curZ+TYPES[mb.type].h+1));
    if(onSession){
      gesture.candidate=mb;gesture.sessionDrag=true;
      if(tile2){gesture.grabDX=tile2.gx-moveSession.curX;
        gesture.grabDZ=tile2.gz-moveSession.curZ;}
    }
    return;
  }
  if(b){
    gesture.candidate=b;
    if(editMode&&typeof editTool!=="undefined"&&editTool==="erase")gesture.eraseDrag=true;
    else if(editMode)gesture.editDrag=true;
    else gesture.longPress=true;
  }
});
el.addEventListener("pointermove",function(e){
  if(mode==="attack"&&SPELLS[selectedTroop]){
    var pg=pointerGround(e.clientX,e.clientY);
    if(pg)showSpellPreview(pg.x,pg.z);
  }
  if(!pointers.has(e.pointerId)){
    /* mouse hover ghost preview */
    if((placing||trayPlacing)&&mode==="home"){
      var ht=groundTile(e.clientX,e.clientY);
      if(ht)updateGhost(ht.gx,ht.gz);
    }
    return;
  }
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(gesture&&gesture.kind==="pinch"){
    var pts=Array.from(pointers.values());
    if(pts.length>=2){
      var midX=(pts[0].x+pts[1].x)/2,midY=(pts[0].y+pts[1].y)/2;
      var d=Math.max(24,Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y));
      camDist=clampCamDist(gesture.startCamDist*gesture.startDist/d);
      if(gesture.anchor){
        var g=pointerGround(midX,midY);
        if(g){camTarget.x+=gesture.anchor.x-g.x;camTarget.z+=gesture.anchor.z-g.z;}
      }
      softClampTarget(0.25);
    }
    return;
  }
  if(!gesture||gesture.id!==e.pointerId)return;
  gesture.x=e.clientX;gesture.y=e.clientY;
  if(gesture.kind==="wall"){
    var t2=groundTile(e.clientX,e.clientY);
    if(t2){
      var key=t2.gx+","+t2.gz;
      if(key!==lastPaintTile){lastPaintTile=key;
        if(canPlace("wall",t2.gx,t2.gz))placeAt(t2.gx,t2.gz);}
    }
    return;
  }
  if(gesture.kind==="erase"){
    var eb2=pickBuilding(e.clientX,e.clientY);
    if(eb2)eraseBuildingAt(eb2);
    return;
  }
  if(gesture.kind==="drag"){updateDrag(e.clientX,e.clientY);return;}
  if(gesture.kind==="session"){
    var st=groundTile(e.clientX,e.clientY);
    if(st)updateMoveSession(st.gx-gesture.grabDX,st.gz-gesture.grabDZ);
    return;
  }
  if(gesture.kind==="maybe"){
    var dist=Math.hypot(e.clientX-gesture.startX,e.clientY-gesture.startY);
    if(dist<=TAP_SLOP){
      if((placing||trayPlacing)&&mode==="home"){
        var gt=groundTile(e.clientX,e.clientY);
        if(gt)updateGhost(gt.gx,gt.gz);
      }
      return;
    }
    /* past the movement threshold: no longer a tap */
    gesture.moved=true;hidePressRing();
    if(gesture.eraseDrag){
      var eb=pickBuilding(e.clientX,e.clientY);
      if(eb)eraseBuildingAt(eb);
      gesture.kind="erase";return;
    }
    if(gesture.editDrag&&gesture.candidate){
      if(beginDrag(gesture.candidate,gesture.startX,gesture.startY)){
        gesture.kind="drag";updateDrag(e.clientX,e.clientY);return;
      }
    }
    if(gesture.sessionDrag){
      gesture.kind="session";
      var st2=groundTile(e.clientX,e.clientY);
      if(st2)updateMoveSession(st2.gx-gesture.grabDX,st2.gz-gesture.grabDZ);
      return;
    }
    /* NORMAL MODE / RAID: drag anywhere, even over buildings = camera only */
    gesture.kind="pan";
    gesture.lastMoveT=performance.now();
    gesture.panStartT=gesture.lastMoveT;
    gesture.panStartTX=camTarget.x;gesture.panStartTZ=camTarget.z;
    gesture.lastTX=camTarget.x;gesture.lastTZ=camTarget.z;
  }
  if(gesture.kind==="pan"){
    var now=performance.now();
    panAnchorTo(e.clientX,e.clientY,gesture.anchor);
    /* velocity from the last ~140ms of samples — for smooth momentum */
    if(!gesture.samples)gesture.samples=[];
    gesture.samples.push({t:now,x:camTarget.x,z:camTarget.z});
    while(gesture.samples.length>2&&now-gesture.samples[0].t>450)gesture.samples.shift();
    var s0=gesture.samples[0];
    for(var si=0;si<gesture.samples.length;si++){
      if(now-gesture.samples[si].t>=90){s0=gesture.samples[si];break;}
    }
    var dtm=(now-s0.t)/1000;
    if(dtm>0.05){
      gesture.velX=(camTarget.x-s0.x)/dtm;
      gesture.velZ=(camTarget.z-s0.z)/dtm;
    }else if(gesture.panStartT&&(now-gesture.panStartT)>60){
      /* if events arrived in bursts, use the whole pan's average velocity */
      var dt2=(now-gesture.panStartT)/1000;
      gesture.velX=(camTarget.x-gesture.panStartTX)/dt2;
      gesture.velZ=(camTarget.z-gesture.panStartTZ)/dt2;
    }
    gesture.lastMoveT=now;gesture.lastTX=camTarget.x;gesture.lastTZ=camTarget.z;
  }
});
function pointerEnd(e,cancelled){
  var wasGesture=gesture;
  pointers.delete(e.pointerId);
  if(wasGesture&&wasGesture.kind==="pinch"){
    if(pointers.size>=2){startPinch();return;}
    if(pointers.size===1){
      /* one finger remains: pan continues from there, no accidental tap/deploy */
      var rem=Array.from(pointers.entries())[0];
      gesture={kind:"pan",id:rem[0],startX:rem[1].x,startY:rem[1].y,
        x:rem[1].x,y:rem[1].y,startT:performance.now(),moved:true,
        candidate:null,velX:0,velZ:0,lastMoveT:performance.now(),
        lastTX:camTarget.x,lastTZ:camTarget.z,
        anchor:pointerGround(rem[1].x,rem[1].y)};
    }else gesture=null;
    return;
  }
  if(!wasGesture||wasGesture.id!==e.pointerId)return;
  gesture=null;hidePressRing();
  if(wasGesture.kind==="wall"){wallPainting=false;return;}
  if(wasGesture.kind==="drag"){
    if(cancelled)cancelDragSilent();else endDrag();
    return;
  }
  if(wasGesture.kind==="session")return;
  if(wasGesture.kind==="pan"){
    var age=performance.now()-wasGesture.lastMoveT;
    lastPanVel={x:wasGesture.velX,z:wasGesture.velZ,age:Math.round(age)};
    if(!cancelled&&age<230){
      var sp=Math.hypot(wasGesture.velX,wasGesture.velZ);
      if(sp>1.8){
        var cap=Math.min(1,30/Math.max(1,sp))*0.55*Math.exp(-age/220);
        camVel.x=wasGesture.velX*cap;camVel.z=wasGesture.velZ*cap;
      }
    }
    return;
  }
  /* maybe = tap? */
  if(cancelled)return;
  var dur=performance.now()-wasGesture.startT;
  var dist=Math.hypot(e.clientX-wasGesture.startX,e.clientY-wasGesture.startY);
  if(dist>TAP_SLOP||dur>TAP_MAX_MS)return;
  var zoomable=!placing&&!trayPlacing&&!moveSession;
  var now=performance.now();
  if(zoomable&&lastTap&&now-lastTap.t<430&&
     Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<46){
    lastTap=null;
    doubleTapZoom(e.clientX,e.clientY);
    return;
  }
  handleTap(e.clientX,e.clientY);
  lastTap=zoomable?{t:now,x:e.clientX,y:e.clientY}:null;
}
el.addEventListener("pointerup",function(e){pointerEnd(e,false);});
el.addEventListener("pointercancel",function(e){pointerEnd(e,true);});
el.addEventListener("wheel",function(e){
  e.preventDefault();camAnim=null;camVel.x=0;camVel.z=0;
  zoomAt(e.clientX,e.clientY,camDist*(e.deltaY>0?1.11:0.9));
},{passive:false});
$("themeBtn").addEventListener("click",function(){audio();startMusic();cycleTheme();});
$("zoomIn").addEventListener("click",function(){animateCamTo(camDist*0.7);SFX.tap();});
$("zoomOut").addEventListener("click",function(){animateCamTo(camDist*1.45);SFX.tap();});
$("attackBtn").addEventListener("click",openEnemySelect);
$("buildBtn").addEventListener("click",function(){openSheet("shop");});
$("armyBtn").addEventListener("click",function(){openSheet("army");});
$("settingsBtn").addEventListener("click",function(){
  var html="<h2>Settings</h2><p class='sub'>"+escHtml(S.villageName||"Aoi Kingdom")+" — a bigger sky island with clear, sharp graphics</p>"+
    '<div class="setRow"><span>Sound effects</span><button id="muteBtn">'+(muted?"OFF — Turn on":"ON — Mute")+"</button></div>"+
    '<div class="setRow"><span>Music</span><button id="musicBtn">'+(musicMuted?"OFF — Turn on":"ON — Mute")+"</button></div>"+
    '<div class="setRow"><span>Voice lines</span><button id="voiceBtn">'+(voiceMuted?"OFF — Turn on":"ON — Mute")+"</button></div>"+
    '<div class="setRow"><span>Graphics quality</span><button id="qualityBtn">'+qualityMode.toUpperCase()+"</button></div>"+
    "<p class='helpText' id='qualityNote' style='margin:2px 0 8px'></p>"+
    "<p class='helpText' id='perfNote' style='margin:2px 0 8px'></p>"+
    '<div class="setRow"><span>🌙 Village theme</span><button id="themeSetBtn">'+themeMode.toUpperCase()+"</button></div>"+
    "<p class='helpText' style='margin:2px 0 8px'>DAY = sunshine · NIGHT = moon, stars, lamps and fireflies · AUTO = follows your clock (night 6:30 PM–6:30 AM). Raids stay bright enough to read.</p>"+
    '<div class="setRow"><span>🏆 Quests & Achievements</span><button id="questBtn">Open</button></div>'+
    '<div class="setRow"><span>🏆 League & Daily Challenges</span><button id="leagueBtn">Open</button></div>'+
    '<div class="setRow"><span>👑 Queen Gear & Training</span><button id="heroBtn">Open</button></div>'+
    '<div class="setRow"><span>🎒 Backpack · Helpers · Collections</span><button id="bagSetBtn">Open</button></div>'+
    '<div class="setRow"><span>🛡 Defense Log</span><button id="defLogBtn">Open</button></div>'+
    '<div class="setRow"><span>Replay tutorial</span><button id="tutBtn">Show</button></div>'+
    '<div class="setRow"><span>New game (reset progress)</span><button class="danger" id="resetBtn">Reset</button></div>'+
    "<p class='helpText'><b>Camera:</b> One-finger drag = camera (even over buildings — they will not move), two-finger pinch = zoom + pan, double-tap = zoom in/out. The camera glides smoothly when you let go.<br><b>Move:</b> <b>Press and hold</b> a building (the ring fills and it lifts up), then drag and release — green = good spot, red = blocked, and a bad drop returns it to its old spot. Or tap a building and choose <b>✋ Move</b>: drag or use the nudge arrows, then tap ✓ Place Here. In ✋ <b>EDIT</b> mode, drag buildings directly and drag empty ground for the camera; you also get the grid, tray, Remove All and wall-row move/rotate.<br><b>Game:</b> Upgrade the Crystal Core to Lv 5. Core Lv 3 unlocks Sakura Healer, Boom Imp, Frost Tower, Petal Tower and Sky Mine. Core Lv 4 unlocks Sky Rider, Crystal Vault and the Crystal Core weapon (the Core shoots back!). In EDIT mode red circles show every defense range and loot with no cover glows red — test your layout with TEST MY DEFENSE, where the Queen defends too. Builders are limited — building and upgrading take time, or use 💎 Finish Now. Lab = troop AND spell research. Spell Forge brews elixir spells (2 slots each): Bolt/Heal/Rage, Freeze (Core 3), Jump (Core 4), Clone Petals + Totem Stone taunt (Core 5), Invisibility Veil + Recall Banner (Core 6), Revive Blossom + Heroic Surge Nova refresh (Core 7). Dark Spell Forge (Core 6) brews dark spells with Dark Crystal (1 slot each): Poison Mist, Earthquake Shard, Haste Wind, Skeleton Call, Bat Swarm + Overgrowth Vines + Ice Block (Core 7), Angry Roar (Core 8). EVENT spells (Snow Gift, Birthday Boom, Frostmite Bag, Yellow Card) come from daily/event rewards — the featured one rotates daily. Select a spell card in a raid to see its radius and effect, then tap to cast. Guild Hall (Core 2) = request simulated Guild troops. Siege Workshop (Core 4) builds 9 siege machines, 1 per raid: Crystal Ram / Stone Cart jump and smash, Stone Blimp and Sky Ship fly to the Core dropping bombs and troops, Sky Siege Balloon parks and spawns troops, Petal Log Launcher rolls logs through walls, Flame Flinger snipes with fireballs, Battle Drill burrows to the Core and stuns, Troop Launcher flings troops over walls — carrying machines load Guild troops, and machines upgrade to Lv 5. Squad Barracks (Core 6) trains 12 preset squads as one housing block; each deploys in formation from one card. 🎒 BAG: Books finish jobs, Hammers upgrade free, Potions boost timers/collectors/raid power, Runes fill storage, Wall Rings upgrade 5 walls free, the Shovel moves obstacles/decorations, Snacks are short boosts, Helpers (Helper Hut, Core 4) speed builders/research, add a second builder job and convert resources daily, and Collections hold hero skins (3 per hero), 4 island sceneries and hero emotes — earn everything from daily rewards, daily challenges, quests, league chests, 3-star raids and the Medal Shop, sell extras for Aoi Crystals. 🎁 EVENT troops (Snow Golem, Pumpkin Imp, Birthday Knight, Royal Ghost Aoi, Party Wizard, Ice Archer): one is featured each day in ARMY and trainable only that day. 21 decorations are placeable from BUILD. Tap the Queen on her dais for gear (Crystal Blade / Sakura Cloak) and training; Sakura Warden joins at Core 5. League tiers raise raid loot; daily challenges reset each day. The Queen's ✦ CRYSTAL NOVA works once per raid. Merged defenses: Twin Archer Tower (Core 5) and Multi-Gear Tower (Core 6) are bought ready-made in BUILD. Crafting Station (Core 6) crafts ONE rotating defense — Hero Hunter, Hot Candle or Cake Launcher — with Spark Stones earned from raid stars; swapping has a 90s cooldown. Revenge Tower (Core 7) gains +18% damage each time your village falls in Test My Defense (max 5 stacks) and resets when your defense holds. Troops: Petal Swordsman swarms cheap; Loot Runner x2 vs resource buildings; Wall Sapper x40 vs walls; Crystal Giant/Balloon/Dragon Rider/Root Rider hunt defenses; Crystal Wizard &amp; Petal Thrower splash; Baby Dragon enrages alone; Tunnel Miner burrows under walls untargetable; Storm Dragon chains lightning; Frost Yeti shakes off chilling Frost Mites; Crystal Titan aura damages everything nearby; Balloon drops a death bomb. Every troop card in ARMY shows its favourite target.<br><b>Keyboard:</b> B = Build, T = Army, A = Attack, E = Edit, 1-7 = troops, 8 = Queen, 9/0/- = spells, Space = deploy, Esc = close.<br><b>Save:</b> Progress saves automatically — close the page and your village will be just as you left it. Collectors keep filling while you are away.</p>"+
    '<button class="ghostBtn" id="setClose">Close</button>';
  showModal(html);
  $("muteBtn").addEventListener("click",function(){muted=!muted;this.textContent=muted?"OFF — Turn on":"ON — Mute";saveGame();if(!muted)SFX.tap();});
  $("musicBtn").addEventListener("click",function(){musicMuted=!musicMuted;this.textContent=musicMuted?"OFF — Turn on":"ON — Mute";saveGame();updateMusicTrack();if(!musicMuted){audio();startMusic();SFX.tap();}});
  $("voiceBtn").addEventListener("click",function(){voiceMuted=!voiceMuted;this.textContent=voiceMuted?"OFF — Turn on":"ON — Mute";saveGame();if(!voiceMuted){audio();playVoice("welcome",true);}});
  function qualityNote(){var n=$("qualityNote");if(n)n.textContent=
    qualityMode==="auto"?"AUTO: sharp when smooth; resolution and effects step down automatically if it lags, and step back up when it recovers. Recommended.":
    qualityMode==="high"?"HIGH: sharpest and prettiest, for fast phones.":
    "LOW: smoothest on slow phones, picture a little softer.";}
  qualityNote();
  (function(){var pn=$("perfNote"),pf=perfSnapshot();
    if(pn)pn.textContent="Performance now: "+pf.fps+" fps · "+pf.frameMs+" ms/frame · "+
      pf.drawCalls+" draw calls · "+fmt(pf.triangles)+" triangles · pixel ratio "+
      pf.pixelRatio.toFixed(2)+" · effects cap "+pf.maxParticles+" particles.";})();
  $("qualityBtn").addEventListener("click",function(){
    qualityMode=qualityMode==="auto"?"high":qualityMode==="high"?"low":"auto";
    qualityStep=0;applyQuality();this.textContent=qualityMode.toUpperCase();qualityNote();saveGame();SFX.tap();
  });
  $("themeSetBtn").addEventListener("click",function(){
    cycleTheme();this.textContent=themeMode.toUpperCase();});
  $("questBtn").addEventListener("click",openAchievements);
  $("leagueBtn").addEventListener("click",openLeagueDaily);
  $("heroBtn").addEventListener("click",openHero);
  $("bagSetBtn").addEventListener("click",function(){openInventory("items");});
  $("defLogBtn").addEventListener("click",openDefenseLog);
  $("tutBtn").addEventListener("click",function(){tutorialStep=0;hideModal();showTutorial();});
  var resetArmed=false;
  $("resetBtn").addEventListener("click",function(){
    if(!resetArmed){resetArmed=true;this.textContent="Sure? Tap again";SFX.error();return;}
    hideModal();resetGame();
  });
  $("setClose").addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
});
var softwareGPU=null, liteGL=false, lastLiteFrame=0;
function isSoftwareGPU(){
  if(softwareGPU!==null)return softwareGPU;
  softwareGPU=false;
  try{
    var gl=renderer.getContext(), ext=gl.getExtension("WEBGL_debug_renderer_info");
    var name=(ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))+" "+String(gl.getParameter(ext.UNMASKED_VENDOR_WEBGL)):"")
      +" "+String(gl.getParameter(gl.RENDERER))+" "+String(gl.getParameter(gl.VENDOR));
    softwareGPU=/swiftshader|llvmpipe|softpipe|software|angle \(google/i.test(name);
  }catch(e){}
  return softwareGPU;
}
function applyQuality(){
  // Perf overhaul: on a lagging phone, resolution is the biggest GPU cost
  // (fill rate), so AUTO sheds it FIRST in steps 2 -> 1.5 -> 1.25 -> 1,
  // with shadows/particles stepping down alongside. It recovers step by
  // step after sustained smooth windows. HIGH stays sharp, LOW stays fast.
  var dpr=window.devicePixelRatio||1, pr, shadows=true, shadowSize=1024;
  if(qualityMode==="auto"&&isSoftwareGPU()){
    liteGL=true;
    renderer.setPixelRatio(0.55);
    if(renderer.shadowMap.enabled){renderer.shadowMap.enabled=false;
      scene.traverse(function(o){if(o.material&&!Array.isArray(o.material))o.material.needsUpdate=true;});}
    if(petals)petals.visible=false;
    if(fireflies)fireflies.visible=false;
    maxParticles=90;resize();return;
  }
  if(qualityMode==="high"){pr=Math.min(dpr,2);maxParticles=260;shadowSize=1024;}
  else if(qualityMode==="low"){pr=1;shadows=false;maxParticles=80;}
  else if(qualityStep===0){pr=Math.min(dpr,2);maxParticles=220;shadowSize=768;}
  else if(qualityStep===1){pr=Math.min(dpr,1.5);maxParticles=150;shadowSize=512;}
  else if(qualityStep===2){pr=Math.min(dpr,1.25);shadows=false;maxParticles=100;shadowSize=512;}
  else{pr=1;shadows=false;maxParticles=70;shadowSize=512;}
  renderer.setPixelRatio(pr);
  if(renderer.shadowMap.enabled!==shadows){
    renderer.shadowMap.enabled=shadows;
    scene.traverse(function(o){if(o.material&&!Array.isArray(o.material))o.material.needsUpdate=true;});
  }
  if(sun.shadow.mapSize.x!==shadowSize){
    sun.shadow.mapSize.set(shadowSize,shadowSize);
    if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
  }
  renderer.shadowMap.needsUpdate=true;
  if(petals){petals.visible=qualityMode!=="low"&&qualityStep<2;
    if(petals.geometry.setDrawRange)
      petals.geometry.setDrawRange(0,qualityStep===1?64:110);}
  if(fireflies&&qualityMode==="low")fireflies.visible=false;
  updateScatterLOD();
  resize();
}
var scatterLODShown=null, scatterFarShown=null;
function updateScatterLOD(){
  /* distance culling tiers: pebbles/dirt vanish first when zoomed out
     (sub-pixel there), grass tufts/flowers only on low quality steps.
     Frustum culling already skips off-camera meshes every frame. */
  var show=qualityMode!=="low"&&qualityStep<2&&camDist<58;
  if(scatterLODShown!==show){
    scatterLODShown=show;
    scatterDetail.forEach(function(m){m.visible=show;});
  }
  var showFar=qualityMode!=="low"&&qualityStep<3;
  if(scatterFarShown!==showFar){
    scatterFarShown=showFar;
    scatterFar.forEach(function(m){m.visible=showFar;});
  }
}
function perfSnapshot(){
  var info=renderer.info;
  return {fps:Math.round(1000/Math.max(1,frameMsEma)*10)/10,
    frameMs:Math.round(frameMsEma*10)/10,drawCalls:info.render.calls,
    triangles:info.render.triangles,pixelRatio:renderer.getPixelRatio(),
    qualityMode:qualityMode,qualityStep:qualityStep,maxParticles:maxParticles,
    particles:particles.length};
}
function resetGame(){
  if(moveSession)cancelMoveSession(true);
  cancelDragSilent();gesture=null;camVel.x=0;camVel.z=0;camAnim=null;
  try{localStorage.removeItem(SAVE_KEY);}catch(e){}
  S=defaultState();mode="home";battle=null;enemyBuildings=[];if(typeof closeExpedition==="function")closeExpedition(true);
  editMode=false;editSnapshot=null;trayPlacing=null;selectedRow=null;dragState=null;
  clearRowHighlight();updateSelOverlays(null);
  if(gridOverlay)gridOverlay.visible=false;
  $("editBar").style.display="none";refreshHeroAbilityBar();
  tutorialStep=0;cancelPlacement();closeSheet();closeInfo();
  $("battleHud").style.display="none";$("deployBar").style.display="none";
  $("deployHint").style.display="none";$("homeBar").style.display="flex";$("hudTop").style.display="flex";
  camTarget.set(0.8,0,3.2);camDist=homeDist();
  applySceneryTexture();applyTheme(0,true);
  buildWorld();refreshHUD();showTutorial();saveGame();
  flashToast("New kingdom started! Collect, build, train, attack, upgrade — good luck!");
}
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"){
    if(moveSession){cancelMoveSession(false);return;}
    closeSheet();closeInfo();cancelPlacement();hideModal();
    if(editMode)exitEditMode(true);
    return;
  }
  if(e.key==="ArrowLeft"){panByPixels(90,0);return;}
  if(e.key==="ArrowRight"){panByPixels(-90,0);return;}
  if(e.key==="ArrowUp"){panByPixels(0,90);return;}
  if(e.key==="ArrowDown"){panByPixels(0,-90);return;}
  if(e.key==="+"||e.key==="="){animateCamTo(camDist*0.75);return;}
  if((e.key==="-"||e.key==="_")&&mode!=="attack"){animateCamTo(camDist*1.35);return;}
  if(mode==="home"){
    if(e.key==="b"||e.key==="B")openSheet("shop");
    else if(e.key==="t"||e.key==="T")openSheet("army");
    else if(e.key==="a"||e.key==="A")openEnemySelect();
    else if(e.key==="e"||e.key==="E"){if(editMode)exitEditMode(true);else enterEditMode();}
  }else if(mode==="attack"&&battle&&!battle.over){
    if(e.key>="1"&&e.key<="7"){selectedTroop=TROOP_ORDER[parseInt(e.key,10)-1];renderDeployBar();}
    else if(e.key==="8"){selectedTroop="hero";renderDeployBar();}
    else if(e.key==="9"){selectedTroop="bolt";renderDeployBar();}
    else if(e.key==="0"){selectedTroop="heal";renderDeployBar();}
    else if(e.key==="-"){selectedTroop="rage";renderDeployBar();}
    else if(e.key==="f"||e.key==="F"){selectedTroop="freeze";renderDeployBar();}
    else if(e.key==="j"||e.key==="J"){selectedTroop="jump";renderDeployBar();}
    else if(e.key==="c"||e.key==="C"){selectedTroop="clone";renderDeployBar();}
    else if(e.key==="v"||e.key==="V"){selectedTroop="invis";renderDeployBar();}
    else if(e.key==="g"||e.key==="G"){selectedTroop="guild";renderDeployBar();}
    else if(e.key==="r"||e.key==="R"){selectedTroop="ram";renderDeployBar();}
    else if(e.key==="w"||e.key==="W"){selectedTroop="warden";renderDeployBar();}
    else if(e.key==="q"||e.key==="Q")heroAbility();
    else if(e.key===" "){
      e.preventDefault();
      deployTroop(selectedTroop,(Math.random()-0.5)*12,15.5);
    }
  }
});

/* Chimney smoke: every building's puffs in ONE Points draw call
   (was one sprite per puff). Positions/sizes/alpha update per frame
   into preallocated buffers — no allocation in the loop. */
var smokePoints=null,smokePos=null,smokeDat=null;
var SMOKE_CAP=72;
function ensureSmokePoints(){
  if(smokePoints)return smokePoints;
  smokePos=new Float32Array(SMOKE_CAP*3);
  smokeDat=new Float32Array(SMOKE_CAP*2);
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(smokePos,3)
    .setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("aData",new THREE.BufferAttribute(smokeDat,2)
    .setUsage(THREE.DynamicDrawUsage));
  var mat=new THREE.ShaderMaterial({
    uniforms:{uMap:{value:smokeTex},
      uHeight:{value:renderer.domElement.height||800}},
    vertexShader:[
      "attribute vec2 aData;",
      "varying float vAlpha;",
      "uniform float uHeight;",
      "void main(){",
      "  vAlpha=aData.y;",
      "  vec4 mv=modelViewMatrix*vec4(position,1.0);",
      "  gl_PointSize=aData.x*0.5*uHeight*projectionMatrix[1][1]/max(1.0,-mv.z);",
      "  gl_Position=projectionMatrix*mv;",
      "}"].join("\n"),
    fragmentShader:[
      "uniform sampler2D uMap;",
      "varying float vAlpha;",
      "void main(){",
      "  vec4 tex=texture2D(uMap,gl_PointCoord);",
      "  gl_FragColor=vec4(tex.rgb,tex.a*vAlpha);",
      "  #include <tonemapping_fragment>",
      "  #include <colorspace_fragment>",
      "}"].join("\n"),
    transparent:true,depthWrite:false});
  smokePoints=new THREE.Points(geo,mat);
  smokePoints.frustumCulled=false;smokePoints.renderOrder=4;
  fxGroup.add(smokePoints);
  return smokePoints;
}
function updateSmokePoints(){
  var pts=ensureSmokePoints();
  var smokeAmt=qualityMode==="low"?0:qualityStep>=2?0.45:1;
  var n=0;
  if(smokeAmt>0){
    var bs=currentBuildings();
    for(var bi=0;bi<bs.length&&n<SMOKE_CAP;bi++){
      var b=bs[bi];
      if(!b.smokes||!b.smokes.length||!b.mesh||b.dead)continue;
      var t2=TYPES[b.type];
      var cx=b.x-GRID/2+t2.w/2,cz=b.z-GRID/2+t2.h/2;
      var xz=b.mesh.scale.x,ys=b.mesh.scale.y;
      for(var si=0;si<b.smokes.length&&n<SMOKE_CAP;si++){
        var sm=b.smokes[si];
        var t=(perfNow*0.3+sm.off)%1;
        smokePos[n*3]=cx+(sm.x+t*0.95+Math.sin(perfNow*1.7+sm.off*9)*0.08*t)*xz;
        smokePos[n*3+1]=(sm.y+t*2.15)*ys;
        smokePos[n*3+2]=cz+(sm.z+t*0.34)*xz;
        smokeDat[n*2]=(0.68+t*1.65)*xz;
        smokeDat[n*2+1]=0.52*(1-t)*smokeAmt;
        n++;
      }
    }
  }
  pts.geometry.setDrawRange(0,n);
  pts.geometry.attributes.position.needsUpdate=true;
  pts.geometry.attributes.aData.needsUpdate=true;
  pts.material.uniforms.uHeight.value=renderer.domElement.height||800;
  pts.visible=n>0;
}

/* All character blob shadows in ONE InstancedMesh draw call. Owners are
   the live character lists; positions come from each mesh + its hidden
   blobShadow record (deploy/camp code already compensates flyers). */
var blobMesh=null,blobCount=0;
var BLOB_CAP=96;
var _blobDummy=new THREE.Object3D();
function ensureBlobMesh(){
  if(blobMesh)return blobMesh;
  blobMesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),
    new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,opacity:0.82,
      depthWrite:false}),BLOB_CAP);
  blobMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  blobMesh.frustumCulled=false;blobMesh.count=0;blobMesh.renderOrder=2;
  fxGroup.add(blobMesh);
  return blobMesh;
}
function pushBlob(mesh){
  if(!mesh||blobCount>=BLOB_CAP)return;
  var sh=mesh.userData&&mesh.userData.shadow;
  if(!sh)sh=mesh.getObjectByName?mesh.getObjectByName("blobShadow"):null;
  if(!sh)return;
  var size=(sh.userData.r||0.5)*2.7*mesh.scale.x;
  _blobDummy.position.set(mesh.position.x,
    mesh.position.y+sh.position.y*mesh.scale.y,mesh.position.z);
  _blobDummy.rotation.set(-Math.PI/2,0,0);
  _blobDummy.scale.set(size,size,1);
  _blobDummy.updateMatrix();
  blobMesh.setMatrixAt(blobCount++,_blobDummy.matrix);
}
function updateBlobShadows(){
  ensureBlobMesh();
  blobCount=0;
  if(mode==="home"){
    villagers.forEach(function(v){pushBlob(v.mesh);});
    campFigures.forEach(function(f){pushBlob(f);});
    patrolGuards.forEach(function(g){pushBlob(g.mesh);});
    pushBlob(homeHero);pushBlob(homeWarden);pushBlob(homeDragon);pushBlob(homeRam);
  }else if(battle){
    battle.troops.forEach(function(tr){if(!tr.dead)pushBlob(tr.mesh);});
    if(battle.guards)battle.guards.forEach(function(g){if(!g.dead)pushBlob(g.mesh);});
  }
  blobMesh.count=blobCount;
  blobMesh.instanceMatrix.needsUpdate=true;
  blobMesh.visible=blobCount>0;
}

