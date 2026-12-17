/* Aoi Kingdom — Sky island, pond, trees, scenery
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- island ---------- */
var islandGroup=new THREE.Group(); scene.add(islandGroup);
var worldGroup=new THREE.Group(); scene.add(worldGroup);
var fxGroup=new THREE.Group(); scene.add(fxGroup);
var clouds=[], petals=null, petalData=[], birds=[], scatterDetail=[], scatterFar=[];
function grassTexture(){
  /* 2048 grass is ~22MB with mips: LOW quality / software GL gets
     1024 (5.5MB), default keeps the crisp painted board */
  var S=(qualityMode==="low"||(typeof liteGL!=="undefined"&&liteGL))?1024:2048;
  var c=document.createElement("canvas");c.width=c.height=S;
  var g=c.getContext("2d"), cell=S/GRID;
  /* clean strategy-board grass: rich two-tone checker, soft painted variation */
  for(var x=0;x<GRID;x++)for(var z=0;z<GRID;z++){
    var _sc=(typeof S!=="undefined"&&S&&S.collections)?SCENERIES[sceneryId()]:SCENERIES.sakuraDay;
    g.fillStyle=((x+z)%2===0)?_sc.grassA:_sc.grassB;
    g.fillRect(x*cell,z*cell,cell+1,cell+1);
  }
  var confN=qualityMode==="low"?24:qualityStep>=2?36:60;
  for(var i=0;i<confN;i++){ // large soft meadow variation (no noise)
    var gx=Math.random()*S,gy=Math.random()*S,gr2=60+Math.random()*150;
    var rg=g.createRadialGradient(gx,gy,4,gx,gy,gr2);
    rg.addColorStop(0,Math.random()<0.55?"rgba(190,245,170,0.13)":"rgba(24,120,62,0.12)");
    rg.addColorStop(1,"rgba(255,255,255,0)");
    g.fillStyle=rg;g.beginPath();g.arc(gx,gy,gr2,0,7);g.fill();
  }
  for(var d=0;d<16;d++){ // soft worn dirt patches
    var dx=Math.random()*S,dy=Math.random()*S,dr=26+Math.random()*46;
    var dg=g.createRadialGradient(dx,dy,3,dx,dy,dr);
    dg.addColorStop(0,"rgba(205,170,110,0.20)");dg.addColorStop(1,"rgba(205,170,110,0)");
    g.fillStyle=dg;g.beginPath();g.ellipse(dx,dy,dr,dr*0.68,Math.random()*3,0,7);g.fill();
  }
  g.lineCap="round";
  for(var bl=0;bl<1500;bl++){ /* painted grass blades, bold not noisy */
    var bx2=Math.random()*S,by2=Math.random()*S,bl2=7+Math.random()*8;
    g.strokeStyle=bl%3===0?"rgba(190,245,170,0.35)":bl%3===1?"rgba(30,130,66,0.32)":"rgba(90,200,120,0.3)";
    g.lineWidth=2.6;
    g.beginPath();g.moveTo(bx2,by2);
    g.quadraticCurveTo(bx2+2,by2-bl2*0.6,bx2+(bl%2?4:-4),by2-bl2);g.stroke();
  }
  /* small half-tile slabs in muted warm grey - never huge beige tiles */
  function stoneArea(x0,z0,w,h,parade,div){
    div=div||2;
    g.fillStyle=parade?"#7e8c66":"#8f7c5c";g.fillRect(x0*cell,z0*cell,w*cell,h*cell);
    var half=cell/div;
    for(var sx=0;sx<w*div;sx++)for(var sz=0;sz<h*div;sz++){
      var px=x0*cell+sx*half,py=z0*cell+sz*half,gap=3.4;
      var v=((sx*13+sz*29)%10)/10;
      g.fillStyle=parade
        ?"rgb("+(196+v*14|0)+","+(206+v*12|0)+","+(168+v*10|0)+")"
        :"rgb("+(208+v*12|0)+","+(194+v*10|0)+","+(160+v*8|0)+")";
      g.beginPath();
      if(g.roundRect)g.roundRect(px+gap/2,py+gap/2,half-gap,half-gap,5);
      else g.rect(px+gap/2,py+gap/2,half-gap,half-gap);
      g.fill();
      g.fillStyle="rgba(255,252,238,0.4)";g.fillRect(px+gap/2+3,py+gap/2+2,half-gap-6,2.6);
      g.fillStyle="rgba(96,78,48,0.32)";g.fillRect(px+gap/2+3,py+half-gap/2-4.6,half-gap-6,2.6);
    }
    g.strokeStyle=parade?"rgba(84,102,62,0.95)":"rgba(122,98,60,0.9)";g.lineWidth=4;
    g.strokeRect(x0*cell+2,z0*cell+2,w*cell-4,h*cell-4);
  }
  stoneArea(7,18,5,5);stoneArea(32,18,5,5);        // resource plots W/E
  stoneArea(7,26,5,5);stoneArea(32,26,5,5);        // storage plots
  stoneArea(14,11,5,5);stoneArea(25,11,5,5);       // defense plots N
  stoneArea(15,31,13,5);                            // barracks + camp yard
  stoneArea(13,36,18,4,true);                       // camp parade ground (troops line up here)
  stoneArea(21,0,2,GRID);          // north-south road
  stoneArea(0,21,GRID,2);          // east-west road
  stoneArea(17,17,10,10,false,1);  // plaza: calm full-cell slabs inside the wall ring
  /* worn dirt + edge stones along the roads and plaza border */
  for(var de=0;de<44;de++){
    var along=Math.random()*S,sideE=de%2?1:-1;
    var ex=de<22?S/2+sideE*cell*1.25:along, ey=de<22?along:S/2+sideE*cell*1.25;
    var eg=g.createRadialGradient(ex,ey,2,ex,ey,cell*0.55);
    eg.addColorStop(0,"rgba(196,158,102,0.20)");eg.addColorStop(1,"rgba(196,158,102,0)");
    g.fillStyle=eg;g.beginPath();g.arc(ex,ey,cell*0.55,0,7);g.fill();
  }
  g.fillStyle="rgba(232,226,240,0.9)";
  for(var es=0;es<GRID;es++){
    [20.82,23.18].forEach(function(off){
      g.beginPath();g.arc(off*cell,(es+0.5)*cell,4.2,0,7);g.fill();
      g.beginPath();g.arc((es+0.5)*cell,off*cell,4.2,0,7);g.fill();
    });
  }
  g.strokeStyle="rgba(90,70,44,0.55)";g.lineWidth=3;
  g.strokeRect(17*cell+3,17*cell+3,10*cell-6,10*cell-6);
  g.strokeStyle="rgba(255,194,28,0.85)";g.lineWidth=6;
  g.beginPath();g.arc(S/2,S/2,cell*3.4,0,7);g.stroke();
  g.strokeStyle="rgba(25,211,197,0.6)";g.lineWidth=4;
  g.beginPath();g.arc(S/2,S/2,cell*4.15,0,7);g.stroke();
  /* sparse painted flowers only — real tufts/flowers are 3D geometry */
  var fcols=["#ffb7d9","#fff3b0","#ffffff","#ff8fb8"];
  for(var f=0;f<240;f++){
    var fx=Math.random()*S,fy=Math.random()*S;
    if(Math.abs(fx-S/2)<cell*6.2&&Math.abs(fy-S/2)<cell*6.2)continue;
    if(Math.abs(fx-S/2)<cell*1.3||Math.abs(fy-S/2)<cell*1.3)continue;
    g.fillStyle=fcols[f%fcols.length];
    g.beginPath();g.arc(fx,fy,3,0,7);g.fill();
    g.fillStyle="rgba(255,210,60,0.95)";
    g.beginPath();g.arc(fx,fy,1.5,0,7);g.fill();
  }
  /* painted darker grass border = finished board edge */
  g.strokeStyle=((typeof S!=="undefined"&&S&&S.collections)?SCENERIES[sceneryId()]:SCENERIES.sakuraDay).border;
  g.lineWidth=cell*0.85;
  g.strokeRect(cell*0.42,cell*0.42,S-cell*0.85,S-cell*0.85);
  g.strokeStyle="rgba(220,255,215,0.5)";g.lineWidth=4;
  g.strokeRect(cell*0.88,cell*0.88,S-cell*1.76,S-cell*1.76);
  var tex=new THREE.CanvasTexture(c);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=Math.min(qualityMode==="low"?2:8,renderer.capabilities.getMaxAnisotropy());
  tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;
  return tex;
}

var waterfalls=[];
var islandTopMat=null;
function applySceneryTexture(){
  if(!islandTopMat)return;
  var old=islandTopMat.map;
  islandTopMat.map=grassTexture();
  islandTopMat.needsUpdate=true;
  if(old&&old.dispose)old.dispose();
}
function buildIsland(){
  var sideMat=texturedMat(mat(0x8a6a9e),"rock");
  var grassMat=new THREE.MeshStandardMaterial({map:grassTexture(),roughness:0.95});
  islandTopMat=grassMat;
  /* grass top plane + rock side box: 2 draw calls instead of a
     6-material box (one call per face group), same look */
  var top=new THREE.Mesh(new THREE.PlaneGeometry(GRID,GRID),grassMat);
  top.rotation.x=-Math.PI/2;top.receiveShadow=true;islandGroup.add(top);
  var topSide=new THREE.Mesh(new THREE.BoxGeometry(GRID,0.78,GRID),sideMat);
  topSide.position.y=-0.41;topSide.receiveShadow=true;islandGroup.add(topSide);
  /* chunky two-tier stone rim = game-board frame */
  [[0,-GRID/2+0.28,GRID+0.35,0.56],[0,GRID/2-0.28,GRID+0.35,0.56],
   [-GRID/2+0.28,0,0.56,GRID+0.35],[GRID/2-0.28,0,0.56,GRID+0.35]].forEach(function(r){
    var trim=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.3,r[3]),texturedMat(mat(0xb7a3d9),"stone"));
    trim.position.set(r[0],0.08,r[1]);trim.receiveShadow=true;trim.castShadow=true;islandGroup.add(trim);
    var cap=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.13,r[3]+0.14),texturedMat(mat(0xe6d9ff),"stone"));
    cap.position.set(r[0],0.28,r[1]);cap.receiveShadow=true;islandGroup.add(cap);
  });
  /* corner posts with gold ball finials */
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(sg){
    var px=sg[0]*(GRID/2-0.28),pz=sg[1]*(GRID/2-0.28);
    var post=new THREE.Mesh(new THREE.BoxGeometry(0.72,0.85,0.72),texturedMat(mat(0x8a76b8),"stone"));
    post.position.set(px,0.42,pz);post.castShadow=true;islandGroup.add(post);
    var ball=new THREE.Mesh(new THREE.SphereGeometry(0.3,16,12),texturedMat(mat(0xffc21c),"gold"));
    ball.position.set(px,1.12,pz);ball.castShadow=true;islandGroup.add(ball);
  });
  /* layered rock cliffs with strata bands */
  function cliffTier(rTop,rBot,h,y,color,seg){
    var m=new THREE.Mesh(new THREE.CylinderGeometry(rTop,rBot,h,seg||4,1),
      texturedMat(mat(color),"rock"));
    m.rotation.y=Math.PI/4;m.position.y=y;islandGroup.add(m);return m;
  }
  cliffTier(GRID*0.705,25.5,3.4,-2.4,0x9a7ab5);
  cliffTier(25.5,19.5,3.6,-5.8,0x8465a5);
  cliffTier(19.5,12.5,3.8,-9.4,0x6e5488);
  cliffTier(12.5,4.5,4.6,-13.4,0x59406f);
  cliffTier(4.5,0.7,4.2,-17.6,0x4a3462);
  [[28.6,-4.15],[22.6,-7.6],[16.2,-11.25],[8.8,-15.6]].forEach(function(band,i){
    var ring=new THREE.Mesh(new THREE.CylinderGeometry(band[0],band[0]*0.97,0.65,4,1),
      texturedMat(mat(i%2?0xb89ad4:0xa68fd0),"rock"));
    ring.rotation.y=Math.PI/4;ring.position.y=band[1];islandGroup.add(ring);
  });
  crystal(islandGroup,1.35,7.5,-8.5,4.5,0x19d3c5);
  crystal(islandGroup,1.0,-8.5,-10,-4,0xff4fa3);
  crystal(islandGroup,0.85,2,-16.8,2,0x9b5de5);
  crystal(islandGroup,0.7,-6.5,-7,8,0xffc21c);
  crystal(islandGroup,0.65,9.5,-12,-5,0xff4fa3);
  crystal(islandGroup,0.55,-3,-13.5,-7,0x19d3c5);
  /* rim boulders + bushes along the perimeter */
  for(var i=0;i<24;i++){
    var side=i%4,t=(Math.floor(i/4)+0.25+Math.random()*0.5)/6-0.5;
    var bx=(side===0?t*GRID:side===1?GRID/2-0.85:side===2?t*GRID:-GRID/2+0.85);
    var bz=(side===0?-GRID/2+0.85:side===1?t*GRID:side===2?GRID/2-0.85:t*GRID);
    if(i%3===2){
      var bush=sph(islandGroup,0.34+Math.random()*0.14,bx,0.26,bz,i%2?0x22c55e:0x159947,0.78);
      bush.castShadow=true;
    }else{
      var s=new THREE.Mesh(new THREE.DodecahedronGeometry(0.3+Math.random()*0.3),
        texturedMat(mat(0x9a86b8),"rock"));
      s.position.set(bx,0.16,bz);s.rotation.set(Math.random(),Math.random()*3,0);
      s.castShadow=true;islandGroup.add(s);
    }
  }
  /* instanced grass tufts + flower heads (one draw call each) */
  function scatterOK(x,z){
    if(Math.abs(x)<6.4&&Math.abs(z)<6.4)return false;      // plaza
    if(Math.abs(x)<1.35||Math.abs(z)<1.35)return false;    // roads
    if(Math.abs(x)>20.6||Math.abs(z)>20.6)return false;    // rim
    return true;
  }
  var dummy=new THREE.Object3D(), placed=0, guard=0;
  var tuftGeo;
  if(THREE.BufferGeometryUtils&&THREE.BufferGeometryUtils.mergeGeometries){
    var blades=[];
    [[0,0,0],[0.1,0.05,0.38],[-0.1,-0.04,-0.38]].forEach(function(bl){
      var bg=new THREE.ConeGeometry(0.09,0.32,5);bg.translate(0,0.14,0);
      var bm=new THREE.Matrix4().makeRotationZ(bl[2]);bm.setPosition(bl[0],0,bl[1]);
      bg.applyMatrix4(bm);blades.push(bg);
    });
    tuftGeo=THREE.BufferGeometryUtils.mergeGeometries(blades,false);
  }else{
    tuftGeo=new THREE.ConeGeometry(0.15,0.26,6);tuftGeo.translate(0,0.11,0);
  }
  var tufts=new THREE.InstancedMesh(tuftGeo,
    new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.95,flatShading:true}),260);
  var tuftCols=[new THREE.Color(0x3fae5a),new THREE.Color(0x5cc873),new THREE.Color(0x2f9e4f),new THREE.Color(0x7ed491)];
  while(placed<260&&guard++<5000){
    var tx=(Math.random()-0.5)*42,tz=(Math.random()-0.5)*42;
    if(!scatterOK(tx,tz))continue;
    dummy.position.set(tx,0,tz);
    dummy.rotation.y=Math.random()*Math.PI;
    var ts=0.6+Math.random()*0.65;dummy.scale.set(ts,ts*(0.8+Math.random()*0.5),ts);
    dummy.updateMatrix();
    tufts.setMatrixAt(placed,dummy.matrix);
    tufts.setColorAt(placed,tuftCols[placed%4]);
    placed++;
  }
  tufts.count=placed;tufts.instanceMatrix.needsUpdate=true;
  if(tufts.instanceColor)tufts.instanceColor.needsUpdate=true;
  islandGroup.add(tufts);scatterFar.push(tufts);
  var flGeo=new THREE.SphereGeometry(0.085,8,6);flGeo.translate(0,0.17,0);
  var flowers=new THREE.InstancedMesh(flGeo,
    new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.7,flatShading:true}),170);
  var flCols=[0xff8fb8,0xfff3b0,0xffffff,0xff6fae,0xc9b8ff,0xffd76e].map(function(h){return new THREE.Color(h);});
  placed=0;guard=0;
  while(placed<170&&guard++<3400){
    var fx2=(Math.random()-0.5)*42,fz2=(Math.random()-0.5)*42;
    if(!scatterOK(fx2,fz2))continue;
    dummy.position.set(fx2,0,fz2);dummy.rotation.y=0;
    var fs=0.85+Math.random()*0.8;dummy.scale.set(fs,fs*0.8,fs);
    dummy.updateMatrix();
    flowers.setMatrixAt(placed,dummy.matrix);
    flowers.setColorAt(placed,flCols[placed%6]);
    placed++;
  }
  flowers.count=placed;flowers.instanceMatrix.needsUpdate=true;
  if(flowers.instanceColor)flowers.instanceColor.needsUpdate=true;
  islandGroup.add(flowers);scatterFar.push(flowers);
  /* pebbles + worn dirt patches: two instanced draw calls, shed on low quality */
  var pebbles=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.1),
    new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.95,flatShading:true}),90);
  var pebCols=[0xbcaee4,0x9a86b8,0xd8cdb8,0x8a76b8].map(function(h){return new THREE.Color(h);});
  placed=0;guard=0;
  while(placed<90&&guard++<2400){
    var px2=(Math.random()-0.5)*42,pz2=(Math.random()-0.5)*42;
    if(!scatterOK(px2,pz2))continue;
    dummy.position.set(px2,0.03,pz2);dummy.rotation.set(0,Math.random()*3,0);
    var ps=0.7+Math.random()*1.1;dummy.scale.set(ps,ps*0.55,ps);
    dummy.updateMatrix();pebbles.setMatrixAt(placed,dummy.matrix);
    pebbles.setColorAt(placed,pebCols[placed%4]);placed++;
  }
  pebbles.count=placed;pebbles.instanceMatrix.needsUpdate=true;
  if(pebbles.instanceColor)pebbles.instanceColor.needsUpdate=true;
  islandGroup.add(pebbles);scatterDetail.push(pebbles);
  var dirtGeo=new THREE.CircleGeometry(0.55,14);dirtGeo.rotateX(-Math.PI/2);
  var dirt=new THREE.InstancedMesh(dirtGeo,
    new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.3,depthWrite:false}),44);
  var dirtCols=[0xc4a06a,0xb08a54,0xd0b078].map(function(h){return new THREE.Color(h);});
  placed=0;guard=0;
  while(placed<44&&guard++<1600){
    var dx2=(Math.random()-0.5)*42,dz2=(Math.random()-0.5)*42;
    if(!scatterOK(dx2,dz2))continue;
    dummy.position.set(dx2,0.018,dz2);dummy.rotation.set(0,Math.random()*3,0);
    var ds=0.8+Math.random()*1.5;dummy.scale.set(ds,1,ds*0.75);
    dummy.updateMatrix();dirt.setMatrixAt(placed,dummy.matrix);
    dirt.setColorAt(placed,dirtCols[placed%3]);placed++;
  }
  dirt.count=placed;dirt.instanceMatrix.needsUpdate=true;
  if(dirt.instanceColor)dirt.instanceColor.needsUpdate=true;
  dirt.renderOrder=1;
  islandGroup.add(dirt);scatterDetail.push(dirt);
  /* waterfalls pouring off the edge, with foam */
  function waterfall(x,z,ry,w){
    var tex=waterfallTex.clone();tex.needsUpdate=true;tex.repeat.set(1,2.2);
    var m=new THREE.Mesh(new THREE.PlaneGeometry(w,11),
      new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0.85,depthWrite:false,side:THREE.DoubleSide}));
    m.position.set(x,-5.3,z);m.rotation.y=ry;m.renderOrder=3;
    islandGroup.add(m);waterfalls.push(m);
    var mist=glowSprite(0xeafaff,w*2.3,0.5);
    mist.position.set(x+(ry?1.4:0),-10.6,z+(ry?0:1.4));mist.material=mist.material.clone();
    mist.userData.baseOp=0.5;mist.userData.ph=Math.random()*6.28;waterfallFoam.push(mist);islandGroup.add(mist);
    var lip=glowSprite(0xd8f6ff,w*1.6,0.55);
    lip.position.set(x,0.35,z);islandGroup.add(lip);
    for(var fi=0;fi<4;fi++){
      var foam=sph(islandGroup,0.34+Math.random()*0.22,
        x+(ry?0.5:(fi-1.5)*w/3.4),-10.3+Math.random()*0.3,
        z+(ry?(fi-1.5)*w/3.4:0.5),0xffffff,0.6);
      foam.material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:0.9});
      foam.castShadow=false;foam.userData.noTex=true;
      foam.userData.baseY=foam.position.y;foam.userData.ph=Math.random()*6.28;
      waterfallFoam.push(foam);
    }
  }
  waterfall(6,GRID/2+0.12,0,4.2);
  waterfall(GRID/2+0.12,-7,Math.PI/2,3.2);
  waterfall(-11,GRID/2+0.12,0,2.6);
  /* warm sun glow in a bright daytime sky */
  sunGlowRef=glowSprite(0xfff0bc,52,0.95);
  sunGlowRef.position.set(72,52,-105);sunGlowRef.material.fog=false;islandGroup.add(sunGlowRef);
  sunCoreRef=glowSprite(0xffffff,17,0.95);
  sunCoreRef.position.set(72,52,-105);sunCoreRef.material.fog=false;islandGroup.add(sunCoreRef);
  /* night sky: moon + star dome + village fireflies (opacity driven by theme) */
  skyMoonGlow=glowSprite(0xdce6ff,44,0);
  skyMoonGlow.position.set(-78,60,-110);skyMoonGlow.material.fog=false;islandGroup.add(skyMoonGlow);
  skyMoonDisc=new THREE.Mesh(new THREE.SphereGeometry(6.4,24,18),
    new THREE.MeshBasicMaterial({color:0xf4f0ff,transparent:true,opacity:0,fog:false}));
  skyMoonDisc.position.set(-78,60,-110);islandGroup.add(skyMoonDisc);
  var starN=240,starPos=new Float32Array(starN*3);
  for(var sti=0;sti<starN;sti++){
    var sa=Math.random()*Math.PI*2,se=0.28+Math.random()*1.15,sr=175;
    starPos[sti*3]=Math.cos(sa)*Math.cos(se)*sr;
    starPos[sti*3+1]=Math.sin(se)*sr;
    starPos[sti*3+2]=Math.sin(sa)*Math.cos(se)*sr;
  }
  var starGeo=new THREE.BufferGeometry();
  starGeo.setAttribute("position",new THREE.BufferAttribute(starPos,3));
  skyStars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xffffff,size:2.1,
    sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false}));
  skyStars.visible=false;islandGroup.add(skyStars);
  var ffN=56,ffPos=new Float32Array(ffN*3);fireflyData=[];
  for(var ffi=0;ffi<ffN;ffi++){
    var ffx=(Math.random()-0.5)*40,ffy=0.6+Math.random()*2.6,ffz=(Math.random()-0.5)*40;
    ffPos[ffi*3]=ffx;ffPos[ffi*3+1]=ffy;ffPos[ffi*3+2]=ffz;
    fireflyData.push({x:ffx,y:ffy,z:ffz,ph:Math.random()*6.28,sp:0.5+Math.random()*0.8});
  }
  var ffGeo=new THREE.BufferGeometry();
  ffGeo.setAttribute("position",new THREE.BufferAttribute(ffPos,3));
  fireflies=new THREE.Points(ffGeo,new THREE.PointsMaterial({size:0.34,map:glowTex,
    color:0xffe97a,transparent:true,opacity:0,depthWrite:false,
    blending:THREE.AdditiveBlending}));
  fireflies.visible=false;islandGroup.add(fireflies);
  /* floating mini islands */
  for(var j=0;j<9;j++){
    var ang=j/9*Math.PI*2+0.4, dist=52+Math.random()*24, y=-6+Math.random()*14;
    var isl=new THREE.Group();
    cyl(isl,2.5,0.35,3.2,0,-1.5,0,0x8465a5,7);
    cyl(isl,2.62,2.45,0.6,0,0.2,0,0x37b58a,7);
    if(j%3===2){ // pine mini island
      cyl(isl,0.13,0.2,0.9,0.4,0.9,0.2,0x7a4a2b,6);
      cone(isl,1.0,1.3,0.4,1.85,0.2,0x2e9e6b,8).userData.noTex=true;
      cone(isl,0.74,1.1,0.4,2.6,0.2,0x35b57a,8).userData.noTex=true;
      cone(isl,0.48,0.9,0.4,3.3,0.2,0x27855c,8).userData.noTex=true;
    }else{
      cyl(isl,0.13,0.21,1.05,0.45,0.98,0.2,0x7a4a2b,6);
      sph(isl,1.0,0.45,2.0,0.2,0xffa8c8,0.86);
      sph(isl,0.68,-0.3,1.68,-0.35,0xff8fb8,0.86);
      sph(isl,0.5,0.85,1.6,0.55,0xffc2da,0.86);
    }
    crystal(isl,0.32,-0.95,0.8,0.7,j%2?0x19d3c5:0xff4fa3);
    sph(isl,0.17,1.15,0.58,-0.8,0xfff3b0,1);sph(isl,0.15,-1.25,0.55,-0.5,0xffb7d9,1);
    var sc=0.85+Math.random()*0.9;isl.scale.setScalar(sc);
    isl.position.set(Math.cos(ang)*dist,y,Math.sin(ang)*dist);
    isl.userData={ang:ang,dist:dist,y:y,speed:0.006+Math.random()*0.008,bob:Math.random()*6};
    applyTextures(isl);
    mergeStatic(isl,null,{strength:0}); /* one bucket mesh per mini island */
    islandGroup.add(isl); clouds.push(isl);
  }
  /* puffy white clouds drifting below / around the island */
  for(var k=0;k<10;k++){
    var cl=new THREE.Group(), cm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,
      transparent:true,opacity:0.96,flatShading:true,emissive:0xdcecf8,emissiveIntensity:0.35});
    for(var p=0;p<5;p++){
      var sm=new THREE.Mesh(new THREE.SphereGeometry(1.5+Math.random()*1.6,10,8),cm);
      sm.position.set(p*1.75-4.4,Math.random()*0.7,Math.random()*1.7-0.85); sm.scale.y=0.5; cl.add(sm);
    }
    var a2=k/10*Math.PI*2+0.2, d2=42+Math.random()*28;
    cl.position.set(Math.cos(a2)*d2,-6-Math.random()*6,Math.sin(a2)*d2);
    cl.userData={ang:a2,dist:d2,y:cl.position.y,speed:0.01+Math.random()*0.011,bob:Math.random()*6};
    mergeStatic(cl,null,{strength:0}); /* 5 puffs -> 1 draw call per cloud */
    islandGroup.add(cl); clouds.push(cl);
  }
  /* birds: three small birds circle the island, wings flapping */
  birds=[];
  [[0xffffff,0x19a79b,12.5,7.6,0.13,0],[0xffc2da,0xff4fa3,15.5,9.0,-0.1,2.4],
   [0xbfe3ff,0x2a9db8,19,10.4,0.08,4.4]].forEach(function(cfg){
    var bird=new THREE.Group();
    var body=sph(bird,0.21,0,0,0,cfg[0],0.82);body.scale.z=1.55;body.castShadow=false;
    sph(bird,0.15,0,0.1,0.3,cfg[0],0.95).castShadow=false;
    var beak=cone(bird,0.055,0.2,0,0.08,0.5,0xffb300,6);
    beak.rotation.x=Math.PI/2;beak.castShadow=false;
    sph(bird,0.045,-0.09,0.15,0.4,0x22223a,1).castShadow=false;
    sph(bird,0.045,0.09,0.15,0.4,0x22223a,1).castShadow=false;
    var tail=box(bird,0.2,0.035,0.34,0,0.03,-0.42,cfg[1]);tail.rotation.x=-0.35;tail.castShadow=false;
    function wing(side){
      var pivot=new THREE.Group();pivot.position.set(side*0.13,0.1,0.02);bird.add(pivot);
      var w=box(pivot,0.56,0.035,0.24,side*0.31,0,-0.03,cfg[1]);
      w.castShadow=false;
      var tip=box(pivot,0.3,0.03,0.2,side*0.72,0,-0.08,cfg[0]);
      tip.castShadow=false;
      return pivot;
    }
    bird.userData={wingL:wing(-1),wingR:wing(1),radius:cfg[2],height:cfg[3],
      speed:cfg[4],phase:cfg[5]};
    mergeStatic(bird.userData.wingL,null,{strength:0});
    mergeStatic(bird.userData.wingR,null,{strength:0});
    mergeStatic(bird,[bird.userData.wingL,bird.userData.wingR],{strength:0});
    bird.scale.setScalar(1.12);
    islandGroup.add(bird);birds.push(bird);
  });
  /* sakura petals drifting over the village */
  var pc=document.createElement("canvas");pc.width=pc.height=64;
  var pg=pc.getContext("2d");var grad=pg.createRadialGradient(32,32,4,32,32,30);
  grad.addColorStop(0,"rgba(255,205,230,1)");grad.addColorStop(1,"rgba(255,150,200,0)");
  pg.fillStyle=grad;pg.fillRect(0,0,64,64);
  var N=110,pos=new Float32Array(N*3);
  for(var q=0;q<N;q++){
    pos[q*3]=(Math.random()-0.5)*60;pos[q*3+1]=Math.random()*11;pos[q*3+2]=(Math.random()-0.5)*60;
    petalData.push({s:0.35+Math.random()*0.6,ph:Math.random()*6});
  }
  var pgeo=new THREE.BufferGeometry();
  pgeo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  petals=new THREE.Points(pgeo,new THREE.PointsMaterial({size:0.36,map:new THREE.CanvasTexture(pc),transparent:true,depthWrite:false,opacity:0.92}));
  islandGroup.add(petals);
  applyTextures(islandGroup);
  mergeStatic(islandGroup,clouds.concat(waterfalls,birds,[petals,skyStars,fireflies,skyMoonDisc]),{depth:true});
}

