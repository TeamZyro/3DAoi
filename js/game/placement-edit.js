/* Aoi Kingdom — Placement, moving, Village Edit Mode
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- placement / moving ---------- */
function showBanner(text){
  $("bannerText").textContent=text;$("banner").style.display="flex";popEl($("banner"),"dropInX");
}
function hideBanner(){$("banner").style.display="none";}
function showHighlight(gx,gz,w,h,ok){
  if(!highlight)return;
  var c={x:gx-GRID/2+w/2,z:gz-GRID/2+h/2};
  highlight.scale.set(w,h,1);
  highlight.position.set(c.x,0.06,c.z);
  highlight.material.color.setHex(ok?0x2ee6a8:0xff2b3a);
  highlight.visible=true;
}
function makeGhost(type){
  if(ghost){worldGroup.remove(ghost);ghost=null;}
  var fake=mkBuilding(type,0,0,1);
  ghost=buildModel(fake);
  ghost.traverse(function(o){
    if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=0.55;o.castShadow=false;}
  });
  ghost.visible=false;worldGroup.add(ghost);
}
function startPlacing(type){
  var t=TYPES[type];
  if((t.coreReq||1)>coreLevel()){flashToast("🔒 "+t.name+" requires Core Lv "+t.coreReq+"!");SFX.error();return;}
  var owned=S.buildings.filter(function(b){return b.type===type;}).length+
    S.inventory.filter(function(i){return i.type===type;}).length;
  if(owned>=allowedMax(type)){flashToast("Max count reached! Upgrade the Crystal Core.");SFX.error();return;}
  if(!canAfford(t.cost)){flashToast(missingMsg(t.cost));SFX.error();return;}
  if(buildTimeFor(type)>0&&buildersFree()<=0){flashToast("All builders are busy! Wait or build a Builder Hut.");SFX.error();return;}
  closeSheet();closeInfo();if(moveSession)cancelMoveSession(true);
  placing=type;moving=null;trayPlacing=null;
  makeGhost(type);
  showBanner(t.name+" — tap an empty spot to place it"+(type==="wall"?" (drag = line)":""));
  SFX.tap();
}
/* Move-button placement: the building lifts; pick a spot by drag/tap/nudge,
   tap the big ✓ Place Here, or ✕ to return it to its old spot. */
function startMoving(b){
  closeSheet();
  if(moveSession)cancelMoveSession(true);
  moving=b.id;placing=null;trayPlacing=null;
  selectedId=b.id;
  if(ghost)ghost.visible=false;
  $("infoPanel").style.display="none";
  moveSession={id:b.id,origX:b.x,origZ:b.z,curX:b.x,curZ:b.z,valid:true};
  liftMesh(b);
  showBanner(TYPES[b.type].name+" picked up — drag to a spot, then tap ✓ Place Here");
  var pad=$("movePad");
  pad.style.display="flex";
  pad.style.bottom=editMode?"calc(max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)) + 196px)":"";
  popEl(pad,"popInX");
  updateMoveSession(b.x,b.z);
  if(navigator.vibrate)navigator.vibrate(14);
  SFX.pickup();
}
function moveSessionBuilding(){
  if(!moveSession)return null;
  return S.buildings.filter(function(x){return x.id===moveSession.id;})[0]||null;
}
function updateMoveSession(gx,gz){
  var b=moveSessionBuilding();if(!b)return;
  var t=TYPES[b.type];
  var nx=Math.max(0,Math.min(GRID-t.w,gx));
  var nz=Math.max(0,Math.min(GRID-t.h,gz));
  moveSession.curX=nx;moveSession.curZ=nz;
  moveSession.valid=canPlace(b.type,nx,nz,b.id);
  if(b.mesh)b.mesh.position.set(nx-GRID/2+t.w/2,0.55,nz-GRID/2+t.h/2);
  showHighlight(nx,nz,t.w,t.h,moveSession.valid);
  showDragShadow(nx,nz,t.w,t.h);
  updateSelOverlays(b,nx,nz);
  $("moveConfirm").className=moveSession.valid?"":"bad";
}
function endMoveSessionUI(){
  moveSession=null;moving=null;hideBanner();hideDragShadow();
  $("movePad").style.display="none";
  if(highlight)highlight.visible=false;
}
function confirmMoveSession(){
  var b=moveSessionBuilding();if(!b){endMoveSessionUI();return false;}
  if(!moveSession.valid){
    SFX.error();popEl($("movePad"),"shake");
    flashToast("No space here (red) — pick a green spot.");
    return false;
  }
  var changed=(b.x!==moveSession.curX||b.z!==moveSession.curZ);
  b.x=moveSession.curX;b.z=moveSession.curZ;
  endMoveSessionUI();
  positionOverlays(b);dropMesh(b,true);
  if(changed){S.stats.moves++;}
  var shovelUsed=false;
  if(pendingShovelId===b.id){
    pendingShovelId=null;
    if(changed&&bagCount("shovel")>0){
      S.bag.shovel--;S.stats.itemsUsed=(S.stats.itemsUsed||0)+1;shovelUsed=true;
    }
  }
  afterLayoutChange([b.id]);
  selectBuilding(b);
  SFX.drop();refreshHUD();saveGame();
  flashToast(shovelUsed?"🪏 "+TYPES[b.type].name+" moved with the Shovel of Obstacles! ✔ ("+bagCount("shovel")+" left)":
    pendingShovelId===null&&!changed&&bagCount("shovel")>0?TYPES[b.type].name+" stayed put — Shovel not used.":
    TYPES[b.type].name+" moved! ✔");
  return true;
}
function cancelMoveSession(silent){
  if(pendingShovelId!==null&&pendingShovelId!==undefined){
    pendingShovelId=null;
    if(!silent)flashToast("🪏 Shovel move cancelled — your Shovel of Obstacles was NOT used.");
  }
  var b=moveSessionBuilding();
  if(b){
    positionOverlays(b);dropMesh(b,false);
    updateSelOverlays(b);
  }
  endMoveSessionUI();
  if(b&&!silent){selectBuilding(b);SFX.tap();}
}
$("moveConfirm").addEventListener("click",function(){confirmMoveSession();});
$("moveCancel").addEventListener("click",function(){cancelMoveSession(false);});
Array.prototype.forEach.call(document.querySelectorAll("[data-nudge]"),function(btn){
  btn.addEventListener("click",function(){
    if(!moveSession)return;
    var d=btn.getAttribute("data-nudge").split(",");
    updateMoveSession(moveSession.curX+parseInt(d[0],10),
      moveSession.curZ+parseInt(d[1],10));
    SFX.tap();
  });
});
function cancelPlacement(){
  if(moveSession){cancelMoveSession(true);}
  placing=null;moving=null;trayPlacing=null;hideBanner();
  if(ghost)ghost.visible=false;
  if(highlight)highlight.visible=false;
  if(editMode)renderTray();
  else if(batchDirty&&mode==="home")rebuildStaticBatches();
}
$("bannerCancel").addEventListener("click",function(){cancelPlacement();SFX.tap();});
function ghostType(){
  if(placing)return placing;
  if(trayPlacing)return trayPlacing;
  if(moving){var mb=S.buildings.filter(function(b){return b.id===moving;})[0];return mb?mb.type:null;}
  return null;
}
function updateGhost(gx,gz){
  var type=ghostType();
  if(!type||!ghost)return;
  var t=TYPES[type];
  var px=Math.max(0,Math.min(GRID-t.w,gx-Math.floor(t.w/2)));
  var pz=Math.max(0,Math.min(GRID-t.h,gz-Math.floor(t.h/2)));
  var ok=canPlace(type,px,pz,moving||undefined);
  ghost.position.set(px-GRID/2+t.w/2,0.05,pz-GRID/2+t.h/2);
  ghost.visible=true;
  showHighlight(px,pz,t.w,t.h,ok);
  ghost.userData.px=px;ghost.userData.pz=pz;ghost.userData.ok=ok;
}
function placeAt(gx,gz){
  if(trayPlacing){
    var tt=TYPES[trayPlacing];
    var tpx=Math.max(0,Math.min(GRID-tt.w,gx-Math.floor(tt.w/2)));
    var tpz=Math.max(0,Math.min(GRID-tt.h,gz-Math.floor(tt.h/2)));
    if(!canPlace(trayPlacing,tpx,tpz)){flashToast("No space here! Red = blocked.");SFX.error();return false;}
    var idx=-1;
    for(var ii=0;ii<S.inventory.length;ii++)if(S.inventory[ii].type===trayPlacing){idx=ii;break;}
    if(idx<0){cancelPlacement();return false;}
    var item=S.inventory.splice(idx,1)[0];
    var nb=mkBuilding(item.type,tpx,tpz,item.level||1);
    if(DEF_MODES[item.type]&&DEF_MODES[item.type].list.indexOf(item.mode)>=0)nb.mode=item.mode;
    nb.stored=item.stored||0;
    S.buildings.push(nb);
    buildWorld();afterLayoutChange([nb.id]);
    makeGhost(trayPlacing);updateGhost(gx,gz);renderTray();
    var nc=buildingCenter(nb);
    burst(nc.x,0.8,nc.z,0xffe9a8,14,2.4,3.2);
    SFX.place();
    var left=S.inventory.filter(function(i){return i.type===trayPlacing;}).length;
    if(left<=0)cancelPlacement();
    else showBanner(tt.name+" — "+left+" left in the tray"+(trayPlacing==="wall"?" (drag = line)":""));
    return true;
  }
  if(placing){
    var type=placing,t=TYPES[type];
    var px=Math.max(0,Math.min(GRID-t.w,gx-Math.floor(t.w/2)));
    var pz=Math.max(0,Math.min(GRID-t.h,gz-Math.floor(t.h/2)));
    if(!canPlace(type,px,pz)){flashToast("No space here! Red = blocked.");SFX.error();return false;}
    if(!canAfford(t.cost)){flashToast(missingMsg(t.cost));SFX.error();cancelPlacement();return false;}
    if(buildTimeFor(type)>0&&buildersFree()<=0){flashToast("All builders are busy!");SFX.error();return false;}
    pay(t.cost);
    var b=mkBuilding(type,px,pz,1);
    if(t.prod)b.stored=0;
    if(buildTimeFor(type)>0)b.upgrading={t:0,dur:buildTimeFor(type),build:true};
    S.buildings.push(b);S.xp+=10;S.stats.built++;
    if(["darkDrill","darkVault","heroHall","workshop","blacksmith","helperHut","petHouse","guardianShrine","darkBarracks","squadBarracks","darkSpellForge"].indexOf(type)>=0)S.stats.newBuilt=(S.stats.newBuilt||0)+1;
    if(type==="frostTower")S.stats.frostBuilt++;
    if(type==="petalTower")S.stats.petalBuilt=(S.stats.petalBuilt||0)+1;
    if(type==="crystalVault")S.stats.vaultBuilt++;
    if(type==="skyMine")S.stats.skyMineBuilt++;
    if((t.defense||type==="craftStation")&&["cannon","tower","thunder","mortar","skyCannon","frostTower","petalTower"].indexOf(type)<0)
      S.stats.newDefBuilt=(S.stats.newDefBuilt||0)+1;
    if(type==="craftStation")syncCraftStations();
    if(t.trap&&["bomb","spring","crystalTrap","skyMine"].indexOf(type)<0)
      S.stats.newTrapBuilt=(S.stats.newTrapBuilt||0)+1;
    if(t.deco)S.stats.decorPlaced++;
    if(type==="wall")S.stats.wallsBuilt++;
    if(type==="wall"||t.trap||t.deco){
      b.mesh=buildModel(b);
      var wc=buildingCenter(b);b.mesh.position.set(wc.x,0,wc.z);
      worldGroup.add(b.mesh);attachOverlays(b);
      /* stays individual while placing (wall lines stay smooth);
         cancelPlacement folds it into the quadrant batch at the end */
      if(BATCH_TYPES[type])batchDirty=true;
      relocateVillagers();
    }else buildWorld();
    afterLayoutChange([b.id]);
    makeGhost(type);updateGhost(gx,gz);
    var c=buildingCenter(b);
    burst(c.x,0.8,c.z,0xffe9a8,16,2.4,3.2);
    SFX.place();refreshHUD();
    advanceTutorial(1);
    var owned=S.buildings.filter(function(x){return x.type===type;}).length+
      S.inventory.filter(function(i){return i.type===type;}).length;
    if(type!=="wall"||owned>=allowedMax(type)||!canAfford(t.cost))cancelPlacement();
    else showBanner("Placing walls — drag or tap. Gold left: "+fmt(S.gold));
    return true;
  }
  if(moving){
    var mb=S.buildings.filter(function(x){return x.id===moving;})[0];
    if(!mb){cancelPlacement();return false;}
    var mt=TYPES[mb.type];
    var mx=Math.max(0,Math.min(GRID-mt.w,gx-Math.floor(mt.w/2)));
    var mz=Math.max(0,Math.min(GRID-mt.h,gz-Math.floor(mt.h/2)));
    if(!moveSession)startMoving(mb);
    updateMoveSession(mx,mz);
    return confirmMoveSession();
  }
  return false;
}

/* ---------- Village Edit Mode ---------- */
var coverageGroup=null;
function rebuildCoverage(){
  ensureOverlays();
  if(typeof scoutView!=="undefined"&&!scoutView&&editMode){
    if(coverageGroup){scene.remove(coverageGroup);coverageGroup=null;}
    var inf0=document.getElementById("editDefInfo");
    if(inf0)inf0.textContent="🛡 Defense Strength: "+defensePower()+" ("+defenseRating(defensePower())+") · Scout OFF";
    return;
  }
  if(coverageGroup){scene.remove(coverageGroup);coverageGroup=null;}
  var info=document.getElementById("editDefInfo");
  if(!editMode||mode!=="home"){if(info)info.textContent="";return;}
  coverageGroup=new THREE.Group();scene.add(coverageGroup);
  var defs=S.buildings.filter(function(b){return !!defStats(b);});
  defs.forEach(function(b){
    var ds=defStats(b),c=buildingCenter(b);
    var drawRange=Math.min(ds.range,15); /* Sky Eagle covers the whole island */
    var disc=new THREE.Mesh(new THREE.CircleGeometry(drawRange,40),
      new THREE.MeshBasicMaterial({color:0xff2b3a,transparent:true,opacity:0.1,depthWrite:false}));
    disc.rotation.x=-Math.PI/2;disc.position.set(c.x,0.05,c.z);disc.renderOrder=4;
    coverageGroup.add(disc);
    var ring=new THREE.Mesh(new THREE.RingGeometry(drawRange-0.09,drawRange,44),
      new THREE.MeshBasicMaterial({color:0xff2b3a,transparent:true,opacity:0.85,side:THREE.DoubleSide,depthWrite:false}));
    ring.rotation.x=-Math.PI/2;ring.position.set(c.x,0.065,c.z);ring.renderOrder=6;
    coverageGroup.add(ring);
    if(b.type==="frostTower"){
      var fr=new THREE.Mesh(new THREE.RingGeometry(TYPES.frostTower.slowRadius-0.09,TYPES.frostTower.slowRadius,44),
        new THREE.MeshBasicMaterial({color:0x7ce8ff,transparent:true,opacity:0.6,side:THREE.DoubleSide,depthWrite:false}));
      fr.rotation.x=-Math.PI/2;fr.position.set(c.x,0.07,c.z);fr.renderOrder=6;
      coverageGroup.add(fr);
    }
  });
  /* weak spots: Core/storages/vault with NO defense covering them glow red */
  var weak=0;
  S.buildings.forEach(function(b){
    if(["core","goldStore","elixirStore","crystalVault"].indexOf(b.type)<0)return;
    var c=buildingCenter(b),covered=0;
    defs.forEach(function(d){
      if(d===b)return;
      var dc=buildingCenter(d);
      if(Math.hypot(dc.x-c.x,dc.z-c.z)<=defStats(d).range)covered++;
    });
    if(!covered){
      weak++;
      var t=TYPES[b.type];
      var m=new THREE.Mesh(new THREE.PlaneGeometry(t.w+0.5,t.h+0.5),
        new THREE.MeshBasicMaterial({color:0xff2b3a,transparent:true,opacity:0.4,depthWrite:false}));
      m.rotation.x=-Math.PI/2;m.position.set(c.x,0.085,c.z);m.renderOrder=7;
      coverageGroup.add(m);
    }
  });
  mergeStatic(coverageGroup,null,{strength:0});
  if(info)info.textContent="🛡 Defense Strength: "+defensePower()+" ("+defenseRating(defensePower())+") · "+
    defs.length+" defenses · red circles = defense range"+
    (weak?" · ⚠ "+weak+" loot building(s) with NO defense cover (glowing red)!":" · ✔ all loot is covered")+
    (coreBuilding()?"":" · ⚠ Crystal Core is in the tray — place it before Save Layout!");
}
function enterEditMode(){
  if(mode!=="home")return;
  closeSheet();closeInfo();cancelPlacement();
  editMode=true;
  rebuildStaticBatches();
  editSnapshot=JSON.stringify({buildings:S.buildings.map(serializeBuilding),inventory:S.inventory});
  ensureOverlays();gridOverlay.visible=true;
  $("homeBar").style.display="none";
  $("editBar").style.display="block";popEl($("editBar"),"popIn");
  editTool="move";renderTray();renderEditTools();rebuildCoverage();
  hideToast();
  flashToast("EDIT MODE: drag ANY building anywhere. Layout slots L1-L3 above, Erase sends to tray, Scout shows defense range.");
  SFX.tap();
}
function exitEditMode(save){
  if(save&&!coreBuilding()){
    flashToast("You must place the Crystal Core! Place it from the tray, then Save.");
    SFX.error();return;
  }
  if(!save&&editSnapshot){
    var snap=JSON.parse(editSnapshot);
    S.inventory=snap.inventory;
    S.buildings=snap.buildings.map(function(sb){
      var b=mkBuilding(sb.type,sb.x,sb.z,sb.level);
      if(DEF_MODES[sb.type]&&DEF_MODES[sb.type].list.indexOf(sb.mode)>=0)b.mode=sb.mode;
      b.stored=sb.stored||0;
      if(sb.upgrading)b.upgrading=sb.upgrading;
      if(sb.clearing)b.clearing=sb.clearing;
      return b;
    });
  }
  if(save)S.stats.edited++;
  editMode=false;editSnapshot=null;trayPlacing=null;selectedRow=null;
  rebuildCoverage();
  clearRowHighlight();closeInfo();cancelPlacement();hideBanner();
  if(gridOverlay)gridOverlay.visible=false;
  $("editBar").style.display="none";
  $("homeBar").style.display="flex";
  buildWorld();afterLayoutChange([]);
  SFX.place();
  flashToast(save?"Layout saved! ✔":"Edit cancelled — old layout restored.");
}
function renderTray(){
  var saveBtn=$("editSave");
  if(saveBtn){saveBtn.disabled=!coreBuilding();
    saveBtn.textContent=coreBuilding()?"✔ Save Layout":"Place the Core first!";}
  var tray=$("tray");if(!tray)return;
  var groups={};
  S.inventory.forEach(function(i){groups[i.type]=(groups[i.type]||0)+1;});
  var types=Object.keys(groups);
  if(!types.length){
    tray.innerHTML='<div id="trayEmpty">Tray is empty — tap a building and choose Remove, or tap Remove All. Drag anything to move it!</div>';
    return;
  }
  tray.innerHTML=types.map(function(type){
    return '<button class="trayItem'+(trayPlacing===type?" sel":"")+'" data-tray="'+type+'">'+
      TYPES[type].name+' <span class="cnt">× '+groups[type]+"</span></button>";
  }).join("");
  Array.prototype.forEach.call(tray.querySelectorAll("[data-tray]"),function(btn){
    btn.addEventListener("click",function(){startTrayPlacing(btn.getAttribute("data-tray"));});
  });
}
function startTrayPlacing(type){
  if(moveSession)cancelMoveSession(true);
  trayPlacing=type;placing=null;moving=null;
  closeInfo();makeGhost(type);renderTray();
  showBanner(TYPES[type].name+" — tap an empty (green) spot to place it"+(type==="wall"?" (drag = line)":""));
  SFX.tap();
}
function removeAllToTray(){
  if(moveSession)cancelMoveSession(true);
  var keep=[],moved=0,keptJobs=0;
  S.buildings.forEach(function(b){
    if(isObstacle(b)||b.upgrading||b.clearing){keep.push(b);if(b.upgrading||b.clearing)keptJobs++;return;}
    S.inventory.push({type:b.type,level:b.level,stored:Math.floor(b.stored||0),
      mode:DEF_MODES[b.type]?defMode(b):undefined});
    moved++;
  });
  S.buildings=keep;selectedRow=null;clearRowHighlight();closeInfo();
  buildWorld();afterLayoutChange([]);renderTray();
  SFX.place();
  flashToast(moved+" items moved to the tray! Now build your new layout."+
    (keptJobs?" ("+keptJobs+" building(s) stayed: a builder is working on them.)":""));
}
$("editBtn").addEventListener("click",enterEditMode);
$("bagBtn").addEventListener("click",function(){if(mode!=="home")return;SFX.tap();openInventory("items");});
$("emoteBtn").addEventListener("click",function(){playEmote(equippedEmote());});
$("editSave").addEventListener("click",function(){exitEditMode(true);});
$("editCancel").addEventListener("click",function(){exitEditMode(false);});
$("editRemoveAll").addEventListener("click",function(){
  showModal("<h2>Remove All?</h2><p class='sub'>All buildings, walls and traps will go to the tray (trees and rocks stay). Then tap the tray to build a new layout. Cancel brings your old layout back.</p>"+
    '<button class="bigBtn" id="raYes">Yes, move all to tray</button>'+
    '<button class="ghostBtn" id="raNo">No, keep it</button>');
  $("raYes").addEventListener("click",function(){hideModal();removeAllToTray();});
  $("raNo").addEventListener("click",function(){hideModal();SFX.tap();});
});

