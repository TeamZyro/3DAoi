/* Aoi Kingdom — Selection overlays + building the home world
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- selection overlays (ring, defense range, edit grid) ---------- */
var selRing=null, rangeDisc=null, rangeRing=null, gridOverlay=null, rowGroup=null, daisGroup=null;
var dragShadow=null, daisGlowMesh=null;
function ensureOverlays(){
  if(selRing)return;
  selRing=new THREE.Mesh(new THREE.RingGeometry(0.86,1,40),
    new THREE.MeshBasicMaterial({color:0xffd21c,transparent:true,opacity:0.95,side:THREE.DoubleSide,depthWrite:false}));
  selRing.rotation.x=-Math.PI/2;selRing.position.y=0.09;selRing.renderOrder=8;selRing.visible=false;scene.add(selRing);
  rangeDisc=new THREE.Mesh(new THREE.CircleGeometry(1,44),
    new THREE.MeshBasicMaterial({color:0xff2b3a,transparent:true,opacity:0.14,depthWrite:false}));
  rangeDisc.rotation.x=-Math.PI/2;rangeDisc.position.y=0.055;rangeDisc.renderOrder=4;rangeDisc.visible=false;scene.add(rangeDisc);
  rangeRing=new THREE.Mesh(new THREE.RingGeometry(0.93,1,52),
    new THREE.MeshBasicMaterial({color:0xff2b3a,transparent:true,opacity:0.85,side:THREE.DoubleSide,depthWrite:false}));
  rangeRing.rotation.x=-Math.PI/2;rangeRing.position.y=0.07;rangeRing.renderOrder=7;rangeRing.visible=false;scene.add(rangeRing);
  var pts=[];
  for(var i=0;i<=GRID;i++){
    pts.push(new THREE.Vector3(i-GRID/2,0.045,-GRID/2),new THREE.Vector3(i-GRID/2,0.045,GRID/2));
    pts.push(new THREE.Vector3(-GRID/2,0.045,i-GRID/2),new THREE.Vector3(GRID/2,0.045,i-GRID/2));
  }
  gridOverlay=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0.4}));
  gridOverlay.visible=false;gridOverlay.renderOrder=3;scene.add(gridOverlay);
  rowGroup=new THREE.Group();scene.add(rowGroup);
  /* ground shadow under a lifted building — the spot stays readable */
  dragShadow=new THREE.Mesh(new THREE.CircleGeometry(0.5,30),
    new THREE.MeshBasicMaterial({color:0x0c2416,transparent:true,opacity:0.38,depthWrite:false}));
  dragShadow.rotation.x=-Math.PI/2;dragShadow.position.y=0.075;
  dragShadow.renderOrder=6;dragShadow.visible=false;scene.add(dragShadow);
}
function showDragShadow(gx,gz,w,h){
  ensureOverlays();
  dragShadow.scale.set(w*1.35,h*1.35,1);
  dragShadow.position.set(gx-GRID/2+w/2,0.075,gz-GRID/2+h/2);
  dragShadow.visible=true;
}
function hideDragShadow(){if(dragShadow)dragShadow.visible=false;}
/* lifting a building: slightly bigger + raised, lands with a pop on release */
function liftMesh(b){
  if(!b.mesh)return;
  unbatchBuilding(b);
  if(!b.mesh.userData.baseScale)b.mesh.userData.baseScale=b.mesh.scale.clone();
  var bs=b.mesh.userData.baseScale;
  b.mesh.scale.set(bs.x*1.07,bs.y*1.07,bs.z*1.07);
  b.mesh.position.y=0.55;
}
function dropMesh(b,pop,deferBatch){
  if(!b.mesh)return;
  var bs=b.mesh.userData.baseScale;
  if(bs)b.mesh.scale.copy(bs);
  b.mesh.position.y=0;
  if(pop&&bs)buildingPops.push({mesh:b.mesh,t:0,base:bs.clone()});
  if((BATCH_TYPES[b.type]||mode==="home")&&!deferBatch)rebuildStaticBatches();
}
function updateSelOverlays(b,atX,atZ){
  ensureOverlays();
  if(!b){selRing.visible=false;rangeDisc.visible=false;rangeRing.visible=false;return;}
  var t=TYPES[b.type];
  var cx=(atX!==undefined?atX:b.x)-GRID/2+t.w/2, cz=(atZ!==undefined?atZ:b.z)-GRID/2+t.h/2;
  var r=Math.max(t.w,t.h)*0.72;
  selRing.userData.r=r;
  selRing.scale.set(r,r,1);selRing.position.set(cx,0.09,cz);selRing.visible=true;
  var ds=defStats(b);
  if(ds){
    var drawRange=Math.min(ds.range,15);
    rangeDisc.scale.set(drawRange,drawRange,1);rangeDisc.position.set(cx,0.055,cz);rangeDisc.visible=true;
    rangeRing.scale.set(drawRange,drawRange,1);rangeRing.position.set(cx,0.07,cz);rangeRing.visible=true;
  }else{rangeDisc.visible=false;rangeRing.visible=false;}
}
function clearRowHighlight(){
  if(!rowGroup)return;
  while(rowGroup.children.length)rowGroup.remove(rowGroup.children[0]);
}
function showRowHighlight(ids){
  ensureOverlays();clearRowHighlight();
  ids.forEach(function(id){
    var b=S.buildings.filter(function(x){return x.id===id;})[0];if(!b)return;
    var c=buildingCenter(b);
    var m=new THREE.Mesh(new THREE.PlaneGeometry(0.96,0.96),
      new THREE.MeshBasicMaterial({color:0xffd21c,transparent:true,opacity:0.4,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.position.set(c.x,0.08,c.z);m.renderOrder=6;rowGroup.add(m);
  });
}
function updateQueenDais(){
  var hall=S.buildings.filter(function(b){return b.type==="heroHall";})[0];
  var core=hall||coreBuilding();if(!core)return;
  var c=buildingCenter(core);
  QUEEN_DAIS.x=c.x-2.7;QUEEN_DAIS.z=c.z+2.2;
  if(daisGroup)daisGroup.position.set(QUEEN_DAIS.x,0,QUEEN_DAIS.z);
  if(homeHero){homeHero.position.x=QUEEN_DAIS.x;homeHero.position.z=QUEEN_DAIS.z;}
  if(homeWarden){homeWarden.position.x=QUEEN_DAIS.x+1.85;homeWarden.position.z=QUEEN_DAIS.z+0.55;}
}
function positionOverlays(b){
  var c=buildingCenter(b),y=buildingBarY(b);
  if(b.mesh)b.mesh.position.set(c.x,0,c.z);
  if(b.bar)b.bar.position.set(c.x,y,c.z);
  if(b.progBar)b.progBar.position.set(c.x,y,c.z);
  if(b.bubble)b.bubble.position.set(c.x,y+0.35,c.z);
  if(b.hammer)b.hammer.position.set(c.x,y-0.55,c.z);
}
function afterLayoutChange(movedIds){
  updateQueenDais();
  relocateVillagers();
  var campMoved=(movedIds||[]).some(function(id){
    var b=S.buildings.filter(function(x){return x.id===id;})[0];
    return b&&b.type==="camp";});
  if(campMoved||(movedIds||[]).some(function(id){var b=S.buildings.filter(function(x){return x.id===id;})[0];return b&&(b.type==="heroHall"||b.type==="petHouse"||b.type==="core");})){refreshCampFigures();buildWorld();}
  if(editMode)rebuildCoverage();
  refreshHUD();saveGame();
}

/* ---------- world build ---------- */
var deployBorder=null, highlight=null, ghost=null;
function clearWorld(){
  mergedGlow=null;mergedGlowSources=[];mergedCanopy=null;mergedCanopySources=[];
  worldGroup.traverse(function(o){
    if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose();
    if(o.isPoints&&o.name==="aGlowPoints"&&o.material)o.material.dispose();
  });
  scene.remove(worldGroup);
  worldGroup=new THREE.Group();scene.add(worldGroup);
  villagers=[];campFigures=[];campProps=[];patrolGuards=[];homeRam=null;
  deployBorder=null;highlight=null;ghost=null;
  /* clear battle FX so leftover projectiles/beams from the last battle
     can never land in the next one */
  if(typeof projectiles!=="undefined"){
    [projectiles,bolts,slashes,shockRings,flashes,beams,decals].forEach(function(list){
      list.forEach(function(fx){
        var m=fx.mesh||fx.grp;
        if(m&&m.parent)m.parent.remove(m);
        if(fx.ring&&fx.ring.parent)fx.ring.parent.remove(fx.ring);
      });
      list.length=0;
    });
    dying.length=0;particles.length=0;
  }
}
/* Freeze local matrices of purely static meshes (merged building/island
   parts): three.js then skips per-frame matrix recomposition for ~1000
   objects. Animated named parts (aCrystal, aFlag, heads, guards...) and
   sprites keep updating; parent groups still move/drag/die as before. */
function freezeStatic(root){
  if(!root)return;
  root.traverse(function(o){
    if(!o.isMesh||o.isSprite)return;
    var n=o,animated=false;
    while(n&&n!==root){if(n.name&&n.name.charAt(0)==="a"&&n.name.length>1&&/[A-Z]/.test(n.name.charAt(1))){animated=true;break;}n=n.parent;}
    if(animated)return;
    o.updateMatrix();o.matrixAutoUpdate=false;
  });
}
/* Phase 6: walls + static deco (flower/fence/rock/lamp) are merged into
   four quadrant batches — ~70 buildings become ~24 draw calls. The
   individual meshes stay in the scene hidden, so drag/edit/death simply
   unbatch that quadrant and everything behaves exactly as before.
   Animated deco (tree/hill canopy sway, pond water) is NOT batched. */
var staticBatches=[];
var batchDirty=false; /* direct-added batch-type meshes awaiting a rebuild */
var BATCH_TYPES={wall:1,flower:1,fence:1,rock:1,lamp:1,tree:1,hill:1};
var ANIM_NODE_NAMES={aCrystal:1,aFlag:1,aHead:1,aFill:1,aFlame:1,aBanner:1,
  aBubble:1,aRipple:1,aCanopy:1,aWater:1,aCart:1,aGuard:1,aDummy:1,aSwirl:1,
  aSmoke:1,aGlowPoints:1,aSpin:1};
function animRootsOf(root){
  var roots=[];
  (function walk(node,isRoot){
    if(!isRoot&&ANIM_NODE_NAMES[node.name]){roots.push(node);return;}
    (node.children||[]).slice().forEach(function(c){walk(c,false);});
  })(root,true);
  return roots;
}
function saveAnimRefs(b){
  b._animOrig={crystal:b.crystal,flag:b.flag,head:b.head,spin:b.spin,fill:b.fill,flame:b.flame,
    canopy:b.canopy,water:b.water,cart:b.cart,guard:b.guard,dummy:b.dummy,swirl:b.swirl,
    guardArmR:b.guardArmR,guardArmL:b.guardArmL,guardHead:b.guardHead,
    banners:b.banners,ripples:b.ripples,bubbles:b.bubbles,smokes:b.smokes};
}
function restoreAnimRefs(b){
  if(!b._animOrig)return;
  var o=b._animOrig;
  b.crystal=o.crystal;b.flag=o.flag;b.head=o.head;b.spin=o.spin;b.fill=o.fill;b.flame=o.flame;
  b.canopy=o.canopy;b.water=o.water;b.cart=o.cart;b.guard=o.guard;b.dummy=o.dummy;
  b.swirl=o.swirl;b.guardArmR=o.guardArmR;b.guardArmL=o.guardArmL;b.guardHead=o.guardHead;
  b.banners=o.banners;b.ripples=o.ripples;b.bubbles=o.bubbles;b.smokes=o.smokes;
  b._animOrig=null;
}
function buildStaticBatches(){
  staticBatches=[];
  if(typeof editMode!=="undefined"&&editMode)return;
  /* home: ONE sector for the whole village (material buckets paid once,
     not per quadrant — lifting a building unbatches briefly, dropping it
     rebuilds). attack: 16 sectors, so when a building dies and its
     sector unbatches, only a few buildings go individual again */
  var sectorCount=mode==="home"?1:16;
  var quads=[];for(var qi=0;qi<sectorCount;qi++)quads.push([]);
  function sectorOf(c){
    if(mode==="home")return 0;
    var sx=c.x<-11?0:c.x<0?1:c.x<11?2:3;
    var sz=c.z<-11?0:c.z<0?1:c.z<11?2:3;
    return sx+sz*4;
  }
  currentBuildings().forEach(function(b){
    b.batched=false;b._batchGlow=null;b._batchCanopy=null;
    if(b.dead||!b.mesh)return;
    /* home: batch every building's static parts. attack: walls/decor plus
       every non-defense building (storages, camps, halls...) — defenses,
       traps and the Core stay individual for heads, hiding and death FX.
       A batched building unbatches its sector when it is destroyed. */
    if(mode!=="home"&&!BATCH_TYPES[b.type]&&
       (b.type==="core"||TYPES[b.type].trap||defStats(b)))return;
    if(mode==="home"&&b.upgrading)return;
    var c=buildingCenter(b);
    quads[sectorOf(c)].push(b);
  });
  quads.forEach(function(list){
    if(list.length<3)return;
    var grp=new THREE.Group(),extras=[];
    list.forEach(function(b){
      var clone=b.mesh.clone(true);
      clone.visible=true;
      var c=buildingCenter(b);
      clone.position.set(c.x,0,c.z);
      /* animated parts stay alive as stand-in clones in a wrapper that
         copies the building transform, so idle animation code keeps
         working in local coordinates exactly as before */
      animRootsOf(clone).forEach(function(o){if(o.parent)o.parent.remove(o);});
      var roots=animRootsOf(b.mesh);
      if(roots.length){
        saveAnimRefs(b);
        var wrap=new THREE.Group();
        wrap.position.set(c.x,0,c.z);
        wrap.scale.copy(b.mesh.scale);
        roots.forEach(function(r){wrap.add(r.clone(true));});
        worldGroup.add(wrap);
        extras.push(wrap);
        b.banners=[];b.ripples=[];b.bubbles=[];b.smokes=[];
        wrap.traverse(function(o){
          if(o.name==="aCrystal")b.crystal=o;
          else if(o.name==="aFlag")b.flag=o;
          else if(o.name==="aHead")b.head=o;
          else if(o.name==="aSpin")b.spin=o;
          else if(o.name==="aFill")b.fill=o;
          else if(o.name==="aFlame")b.flame=o;
          else if(o.name==="aCanopy"){b.canopy=o;b._batchCanopy=o;}
          else if(o.name==="aWater")b.water=o;
          else if(o.name==="aCart")b.cart=o;
          else if(o.name==="aGuard"){b.guard=o;
            b.guardArmR=o.getObjectByName("armR")||null;
            b.guardArmL=o.getObjectByName("armL")||null;
            b.guardHead=o.getObjectByName("headG")||null;}
          else if(o.name==="aDummy")b.dummy=o;
          else if(o.name==="aSwirl")b.swirl=o;
          else if(o.name==="aBanner")b.banners.push(o);
          else if(o.name==="aRipple")b.ripples.push(o);
          else if(o.name==="aBubble")b.bubbles.push(o);
          else if(o.name==="aGlowPoints")b._batchGlow=o;
          else if(o.name==="aSmoke")b.smokes.push({sp:o,x:o.userData.x,
            y:o.userData.y,z:o.userData.z,off:o.userData.off});
        });
      }
      grp.add(clone);
      b.batched=true;b.mesh.visible=false;
    });
    mergeStatic(grp,null,{strength:0});
    grp.traverse(function(o){
      if(o.isMesh){o.updateMatrix();o.matrixAutoUpdate=false;}
    });
    worldGroup.add(grp);
    staticBatches.push({group:grp,buildings:list,extras:extras});
  });
  mergeGlowPoints();
  mergeCanopies();
}
/* Perf: every building's glow Points (19-35 draw calls) become ONE Points
   draw call at world positions. Originals are hidden, not removed;
   unbatchBuilding restores them so a moved building never leaves a ghost
   glow behind. Night boost is driven from animateBuildingIdle via any
   building's glowMat — the merged material is shared into that slot. */
var mergedGlow=null, mergedGlowSources=[];
function mergeGlowPoints(){
  unmergeGlowPoints();
  var sources=[];
  worldGroup.traverse(function(o){
    if(o.isPoints&&o.name==="aGlowPoints"&&o.visible!==false){
      /* skip glows inside hidden (batched-away) building meshes */
      var n=o,hidden=false;
      while(n&&n!==worldGroup){if(n.visible===false){hidden=true;break;}n=n.parent;}
      if(!hidden)sources.push(o);
    }
  });
  if(sources.length<2)return;
  worldGroup.updateMatrixWorld(true);
  var total=0;
  sources.forEach(function(o){total+=o.geometry.attributes.position.count;});
  var pos=new Float32Array(total*3),col=new Float32Array(total*3),
      dat=new Float32Array(total*2),v=new THREE.Vector3(),sc=new THREE.Vector3();
  var w=0;
  sources.forEach(function(o){
    var p=o.geometry.attributes.position,c=o.geometry.attributes.color,
        d=o.geometry.attributes.aData;
    o.getWorldScale(sc);
    for(var i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);o.localToWorld(v);
      pos[w*3]=v.x;pos[w*3+1]=v.y;pos[w*3+2]=v.z;
      col[w*3]=c.getX(i);col[w*3+1]=c.getY(i);col[w*3+2]=c.getZ(i);
      dat[w*2]=d.getX(i)*Math.abs(sc.x);dat[w*2+1]=d.getY(i);
      w++;
    }
    o.visible=false;
  });
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  geo.setAttribute("color",new THREE.BufferAttribute(col,3));
  geo.setAttribute("aData",new THREE.BufferAttribute(dat,2));
  var mat=sources[0].material.clone();
  mergedGlow=new THREE.Points(geo,mat);
  mergedGlow.name="aGlowMerged";mergedGlow.frustumCulled=false;
  mergedGlow.renderOrder=3;
  worldGroup.add(mergedGlow);
  mergedGlowSources=sources;
  /* drive the merged material from the usual per-building update */
  currentBuildings().forEach(function(b){if(b.glowMat)b.glowMat=mat;});
}
function unmergeGlowPoints(){
  if(mergedGlow){
    if(mergedGlow.parent)mergedGlow.parent.remove(mergedGlow);
    mergedGlow.geometry.dispose();mergedGlow.material.dispose();
    mergedGlow=null;
  }
  mergedGlowSources.forEach(function(o){o.visible=true;});
  mergedGlowSources=[];
}
var mergedCanopy=null, mergedCanopySources=[];
function mergeCanopies(){
  unmergeCanopies();
  var sources=[];
  worldGroup.traverse(function(o){
    if(o.name!=="aCanopy")return;
    var n=o,hidden=false;
    while(n&&n!==worldGroup){if(n.visible===false){hidden=true;break;}n=n.parent;}
    if(!hidden)sources.push(o);
  });
  if(sources.length<3)return;
  worldGroup.updateMatrixWorld(true);
  var grp=new THREE.Group(),p=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3();
  sources.forEach(function(o){
    var clone=o.clone(true);
    o.getWorldPosition(p);o.getWorldQuaternion(q);o.getWorldScale(sc);
    clone.position.copy(p);clone.quaternion.copy(q);clone.scale.copy(sc);
    clone.visible=true;clone.name="";
    grp.add(clone);
    o.visible=false;
  });
  mergeStatic(grp,null,{strength:0});
  grp.traverse(function(o){if(o.isMesh){o.updateMatrix();o.matrixAutoUpdate=false;}});
  worldGroup.add(grp);
  mergedCanopy=grp;mergedCanopySources=sources;
}
function unmergeCanopies(){
  if(mergedCanopy){
    if(mergedCanopy.parent)mergedCanopy.parent.remove(mergedCanopy);
    mergedCanopy.traverse(function(o){if(o.isMesh&&o.geometry)o.geometry.dispose();});
    mergedCanopy=null;
  }
  mergedCanopySources.forEach(function(o){o.visible=true;});
  mergedCanopySources=[];
}
function unbatchBuilding(b){
  if(!b||!b.batched)return;
  unmergeGlowPoints(); /* glow returns to per-building points: no ghosts */
  unmergeCanopies();
  for(var i=0;i<staticBatches.length;i++){
    var batch=staticBatches[i];
    if(batch.buildings.indexOf(b)<0)continue;
    batch.group.visible=false;
    batch.extras.forEach(function(o){o.visible=false;});
    batch.buildings.forEach(function(x){
      x.batched=false;x._batchCanopy=null;x._batchGlow=null;
      restoreAnimRefs(x);
      if(x.mesh&&!x.dead)x.mesh.visible=true;
    });
    renderer.shadowMap.needsUpdate=true;
    return;
  }
}
function rebuildStaticBatches(){
  staticBatches.forEach(function(batch){
    batch.group.traverse(function(o){
      if(o.isMesh&&o.geometry)o.geometry.dispose();});
    worldGroup.remove(batch.group);
    batch.extras.forEach(function(o){worldGroup.remove(o);});
    batch.buildings.forEach(function(x){
      x.batched=false;x._batchGlow=null;x._batchCanopy=null;
      restoreAnimRefs(x);
      if(x.mesh&&!x.dead)x.mesh.visible=true;
    });
  });
  staticBatches=[];
  batchDirty=false;
  buildStaticBatches();
  renderer.shadowMap.needsUpdate=true;
}
function buildWorld(){
  clearWorld();
  renderer.shadowMap.needsUpdate=true;
  if(mode==="home")syncCraftStations();
  var bs=currentBuildings();
  bs.forEach(function(b){
    b.mesh=buildModel(b);
    var c=buildingCenter(b);
    b.mesh.position.set(c.x,0,c.z);
    if(b.dead){b.mesh.visible=false;addRubble(b);}
    worldGroup.add(b.mesh);
    freezeStatic(b.mesh);
    attachOverlays(b);
  });
  // tile highlight
  highlight=new THREE.Mesh(new THREE.PlaneGeometry(1,1),
    new THREE.MeshBasicMaterial({color:0x2ee6a8,transparent:true,opacity:0.45,depthWrite:false}));
  highlight.rotation.x=-Math.PI/2;highlight.position.y=0.06;highlight.visible=false;highlight.renderOrder=5;
  worldGroup.add(highlight);
  ensureOverlays();
  if(gridOverlay)gridOverlay.visible=(mode==="home"&&typeof editMode!=="undefined"&&editMode);
  if(mode==="attack")bs.forEach(function(b){
    if(TYPES[b.type].trap&&b.mesh)b.mesh.visible=false;
    if(b.type==="hiddenSpike"){b.revealed=false;if(b.mesh)b.mesh.visible=false;}
    if(b.type==="skyEagle")b.awake=false;
    b.beamT=0;b.beamTarget=null;b.defTarget=null;b.cool=Math.min(b.cool||0,0.4);
  });
  if(mode==="home"){
    updateQueenDais();
    spawnVillagers();refreshCampFigures();
    // heroine dais near the Crystal Core: gold ring, violet disc, sparkle crystals
    var dais=new THREE.Group();daisGroup=dais;dais.position.set(QUEEN_DAIS.x,0,QUEEN_DAIS.z);worldGroup.add(dais);
    cyl(dais,0.8,0.92,0.14,0,0.07,0,0x8a76b8,22);
    cyl(dais,0.7,0.7,0.1,0,0.17,0,0x7b4fd0,22);
    var daisRing=new THREE.Mesh(new THREE.TorusGeometry(0.73,0.05,8,30),mat(0xffc21c,0.3,0.7));
    daisRing.rotation.x=Math.PI/2;daisRing.position.y=0.23;dais.add(daisRing);
    [[-0.72,-0.4],[0.72,-0.4],[-0.54,0.58],[0.54,0.58]].forEach(function(cp){
      crystal(dais,0.14,cp[0],0.42,cp[1],0xff8fd0);});
    var daisGlow=glowSprite(0xffc2da,1.9,0.4);daisGlow.position.y=0.7;dais.add(daisGlow);
    daisGlowMesh=daisGlow;
    mergeStatic(dais,[daisGlow],{strength:0});
    if(!homeHero){
      homeHero=troopMesh("hero");
      mergeStatic(homeHero,[homeHero.userData.armL,homeHero.userData.armR,homeHero.userData.headG,
        homeHero.userData.hairBack,homeHero.userData.cape,homeHero.userData.shadow],{strength:0.55});
    }
    homeHero.position.set(QUEEN_DAIS.x,0.22,QUEEN_DAIS.z);homeHero.rotation.y=0.78;
    worldGroup.add(homeHero);
    if(!homeDragon){
      homeDragon=troopMesh("dragon");
      mergeStatic(homeDragon,[homeDragon.userData.wingL,homeDragon.userData.wingR,
        homeDragon.userData.tail,homeDragon.userData.headG,homeDragon.userData.shadow],{strength:0.55});
    }
    homeDragon.rotation.order="YXZ"; // yaw, then bank roll — never flips
    homeDragon.position.set(16.5,6.7,0);homeDragon.scale.setScalar(0.67);
    worldGroup.add(homeDragon);
    /* Sakura Warden stands beside the Queen once Core Lv 5 unlocks her */
    if(coreLevel()>=5){
      if(!homeWarden){
        homeWarden=troopMesh("warden");
        mergeStatic(homeWarden,[homeWarden.userData.armL,homeWarden.userData.armR,
          homeWarden.userData.headG,homeWarden.userData.hairBack,
          homeWarden.userData.cape,homeWarden.userData.shadow],{strength:0.55});
      }
      homeWarden.position.set(QUEEN_DAIS.x+1.85,0.05,QUEEN_DAIS.z+0.55);
      homeWarden.rotation.y=0.55;
      worldGroup.add(homeWarden);
    }
    spawnPatrolGuards();
    refreshParkedRam();
    refreshHomeHeroesPets();
  }
  if(mode==="attack"){
    // red deploy boundary = the defended village rect; deploy outside it
    var bd=(enemyCfg&&enemyCfg.bounds)||{x0:-13.15,x1:13.15,z0:-13.15,z1:13.15};
    var zw=bd.x1-bd.x0, zd=bd.z1-bd.z0, zcx=(bd.x0+bd.x1)/2, zcz=(bd.z0+bd.z1)/2;
    var zone=new THREE.Mesh(new THREE.PlaneGeometry(zw,zd),
      new THREE.MeshBasicMaterial({color:0xff2b3a,transparent:true,opacity:0.14,depthWrite:false}));
    zone.rotation.x=-Math.PI/2;zone.position.set(zcx,0.05,zcz);zone.renderOrder=4;worldGroup.add(zone);
    deployBorder=new THREE.Group();
    var bm=new THREE.MeshBasicMaterial({color:0xff2b3a});
    [[zcx,bd.z0,zw,0.14],[zcx,bd.z1,zw,0.14],[bd.x0,zcz,0.14,zd],[bd.x1,zcz,0.14,zd]].forEach(function(r){
      var seg=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.1,r[3]),bm);
      seg.position.set(r[0],0.1,r[1]);deployBorder.add(seg);
    });
    worldGroup.add(deployBorder);
    // corner posts (merged with the border into ~2 draw calls)
    [[bd.x0,bd.z0],[bd.x1,bd.z0],[bd.x1,bd.z1],[bd.x0,bd.z1]].forEach(function(p){
      cyl(deployBorder,0.07,0.07,1.0,p[0],0.5,p[1],0xff2b3a,6);
      sph(deployBorder,0.14,p[0],1.05,p[1],0xffd21c,1);
    });
    mergeStatic(deployBorder,null,{strength:0});
  }
  buildStaticBatches();
  if(typeof troopLodOn!=="undefined")troopLodOn=null; /* re-apply LOD to fresh meshes */
}
/* two guards patrol the roads/plaza so the village feels watched over */
function spawnPatrolGuards(){
  patrolGuards=[];
  ["knight","archer"].forEach(function(kind,gi){
    var m=campFigureMesh(kind);
    m.scale.multiplyScalar(0.94);
    var occ=homeOccupancy();
    var st=nearestFreeTile(occ,gi?30:13,21);
    m.position.set(st.gx-GRID/2+0.5,0,st.gz-GRID/2+0.5);
    m.rotation.y=0.78;
    ["legL","legR"].forEach(function(n){m.userData[n]=m.getObjectByName(n)||null;});
    worldGroup.add(m);
    patrolGuards.push({mesh:m,path:null,pathI:0,wait:gi*1.6,ph:Math.random()*6,
      stuckT:0,lastX:m.position.x,lastZ:m.position.z});
  });
}
/* a ready Crystal Ram parks beside the Guild Hall / Barracks, creaking idly */

/* Phase 7: unlocked heroes + assigned pets live in the home village */
function refreshHomeHeroesPets(){
  homeHeroes={};homePets={};
  var offsets={
    king:{x:-2.9,z:-1.6,yaw:0.7},prince:{x:2.9,z:-1.7,yaw:-0.7,y:1.15},
    champion:{x:-3.5,z:1.2,yaw:1.1},duke:{x:3.6,z:1.3,yaw:-1.1,y:2.1,scale:0.52}
  };
  ["king","prince","champion","duke"].forEach(function(kind){
    if(!heroUnlocked(kind))return;
    var o=offsets[kind];
    var mesh=troopMesh(kind);
    mesh.position.set(QUEEN_DAIS.x+o.x,o.y||0,QUEEN_DAIS.z+o.z);
    mesh.rotation.y=o.yaw;
    if(o.scale)mesh.scale.setScalar(o.scale);
    mesh.userData.homeBaseY=o.y||0;
    mesh.userData.homeBaseYaw=o.yaw;
    worldGroup.add(mesh);
    homeHeroes[kind]=mesh;
  });
  var heroPos={
    hero:{x:QUEEN_DAIS.x,z:QUEEN_DAIS.z,y:0.12},
    warden:{x:QUEEN_DAIS.x+1.85,z:QUEEN_DAIS.z+0.55,y:0.05}
  };
  ["king","prince","champion","duke"].forEach(function(kind){
    if(homeHeroes[kind]){
      var o=offsets[kind];
      heroPos[kind]={x:QUEEN_DAIS.x+o.x,z:QUEEN_DAIS.z+o.z,y:o.y||0};
    }
  });
  HERO_ORDER.forEach(function(kind,hi){
    if(!heroUnlocked(kind))return;
    var pet=S.heroPets&&S.heroPets[kind];
    if(!pet||!PETS[pet]||!petUnlocked(pet))return;
    if(!S.buildings.some(function(b){return b.type==="petHouse";}))return;
    var hp=heroPos[kind];if(!hp)return;
    var mesh=troopMesh(pet);
    var px=hp.x+(hi%2?1.15:-1.15),pz=hp.z+0.95;
    var py=PETS[pet].flying?1.55:0;
    mesh.position.set(px,py,pz);
    mesh.rotation.y=hi%2?-0.6:0.6;
    mesh.userData.homeBaseY=py;
    mesh.userData.homeBaseYaw=mesh.rotation.y;
    mesh.userData.homeX=px;mesh.userData.homeZ=pz;
    worldGroup.add(mesh);
    homePets[kind]=mesh;
  });
}
function refreshParkedRam(){
  if(homeRam){worldGroup.remove(homeRam);homeRam=null;}
  if(mode!=="home"||!S.siege||!S.siege.ready)return;
  var parkedKind=siegeReadyKind()||"ram";
  var anchor=S.buildings.filter(function(b){return b.type==="guildHall";})[0]||
    S.buildings.filter(function(b){return b.type==="barracks";})[0]||
    S.buildings.filter(function(b){return b.type==="camp";})[0];
  if(!anchor)return;
  var c=buildingCenter(anchor),occ=homeOccupancy(),spot=null;
  var offs=[[0,3.1],[2.6,2.6],[-2.6,2.6],[3.4,0],[-3.4,0],[0,-3.1],[2.6,-2.6],[-2.6,-2.6]];
  for(var i=0;i<offs.length;i++){
    var px=c.x+offs[i][0],pz=c.z+offs[i][1];
    if(Math.abs(px)>19.6||Math.abs(pz)>19.6)continue;
    if(pointBlocked(occ,px,pz,1.05))continue;
    spot={x:px,z:pz};break;
  }
  if(!spot)return;
  homeRam=troopMesh(parkedKind);
  mergeStatic(homeRam,null,{strength:0.55});
  homeRam.scale.multiplyScalar(0.92);
  homeRam.position.set(spot.x,SIEGES[parkedKind].flying?1.6:0,spot.z);
  homeRam.rotation.y=0.78;
  homeRam.userData.baseYaw=0.78;
  worldGroup.add(homeRam);
}
function addRubble(b){
  var t=TYPES[b.type],c=buildingCenter(b);
  var g=new THREE.Group();
  for(var i=0;i<5;i++){
    var r=new THREE.Mesh(new THREE.DodecahedronGeometry(0.28+Math.random()*0.3),mat(0x6e6480));
    r.position.set((Math.random()-0.5)*(t.w-0.4),0.2,(Math.random()-0.5)*(t.h-0.4));
    r.castShadow=true;g.add(r);
  }
  box(g,t.w-0.3,0.16,t.h-0.3,0,0.08,0,0x59506e);
  mergeStatic(g,null,{strength:0});
  g.position.set(c.x,0,c.z);
  worldGroup.add(g);b.rubble=g;
}

