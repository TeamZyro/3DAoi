/* Aoi Kingdom — Particles, projectiles, battle effects
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ============================== FX ============================== */
var particles=[], projectiles=[], dying=[], bolts=[], slashes=[], shockRings=[];
var decals=[], flashes=[], beams=[], slowMoT=0;
var particleGeo=new THREE.BoxGeometry(0.13,0.13,0.13);
/* Phase 6: ALL particles are one InstancedMesh (one draw call however
   many are alive) with per-instance colour. Count is capped by quality
   (AUTO sheds particles first); the update loop allocates nothing. */
var PARTICLE_CAP=280, particleMesh=null;
var _pDummy=new THREE.Object3D(), _pColor=new THREE.Color();
function ensureParticleMesh(){
  if(particleMesh)return particleMesh;
  particleMesh=new THREE.InstancedMesh(particleGeo,
    new THREE.MeshStandardMaterial({roughness:0.6,flatShading:true}),PARTICLE_CAP);
  particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  particleMesh.frustumCulled=false;particleMesh.count=0;
  particleMesh.castShadow=false;particleMesh.receiveShadow=false;
  fxGroup.add(particleMesh);
  return particleMesh;
}
var particlePool=[];
function burst(x,y,z,color,n,speed,up,opts){
  opts=opts||{};
  /* quality-scaled counts: shed density before the hard cap bites */
  var want=n||12;
  if(qualityMode==="low"||qualityStep>=2)want=Math.ceil(want*0.55);
  else if(qualityStep===1)want=Math.ceil(want*0.8);
  var count=Math.min(want,Math.max(0,maxParticles-particles.length));
  if(count<=0)return;
  ensureParticleMesh();
  _pColor.setHex(color);
  for(var i=0;i<count;i++){
    var a=Math.random()*Math.PI*2, sp=(speed||2.4)*(0.4+Math.random()*0.8);
    var size=(opts.size||1)*(0.7+Math.random()*0.8);
    /* pooled particle objects: zero allocation in battle bursts */
    var p=particlePool.pop()||{};
    p.x=x+(Math.random()-0.5)*(opts.spread||0);
    p.y=y+(Math.random()-0.5)*(opts.spreadY||0);
    p.z=z+(Math.random()-0.5)*(opts.spread||0);
    p.vx=Math.cos(a)*sp+(opts.vx||0);p.vy=(up||3)*(0.5+Math.random());
    p.vz=Math.sin(a)*sp+(opts.vz||0);
    p.life=(opts.life||0.55)+Math.random()*0.45;p.t=0;
    p.spin=Math.random()*9;p.rx=0;p.ry=0;
    p.grav=opts.grav==null?9:opts.grav;
    p.grow=opts.grow||0;p.size=size;p.drag=opts.drag||0;
    p.r=_pColor.r;p.g=_pColor.g;p.b=_pColor.b;
    particles.push(p);
  }
}
function dustBurst(x,z,n,big){
  burst(x,0.32,z,0xe8d8ae,n||10,big?2.6:1.7,big?1.7:1.1,
    {grav:1.6,grow:2.6,size:big?2.5:1.8,life:0.75,spread:0.7,drag:1.6});
  burst(x,0.2,z,0xd9c6a8,Math.ceil((n||10)/2),1.2,0.7,
    {grav:1.1,grow:3.2,size:2.2,life:0.9,spread:1,drag:1.8});
}
function debrisBurst(x,y,z,colors,n){
  colors.forEach(function(col,i){
    burst(x,y,z,col,Math.ceil((n||18)/colors.length),3.1,4.4,
      {size:1.7-i*0.25,life:0.85,spread:0.8});
  });
}
var decalGeo=null, decalPool=[], flashPool=[];
function scorchDecal(x,z,r,color){
  if(decals.length>22){var old=decals.shift();fxGroup.remove(old.mesh);
    if(decalPool.length<26)decalPool.push(old.mesh);}
  if(!decalGeo)decalGeo=new THREE.CircleGeometry(1,24);
  var m=decalPool.pop();
  if(!m)m=new THREE.Mesh(decalGeo,new THREE.MeshBasicMaterial({color:0x2e2438,
    transparent:true,opacity:0.5,depthWrite:false}));
  m.material.color.setHex(color||0x2e2438);m.material.opacity=0.5;
  m.rotation.x=-Math.PI/2;m.position.set(x,0.075,z);m.scale.set(r,r,1);m.renderOrder=3;
  fxGroup.add(m);
  decals.push({mesh:m,t:0,life:9});
}
function flashAt(x,y,z,color,scale,life){
  if(flashes.length>16)return;
  var gl=flashPool.pop();
  if(!gl)gl=glowSprite(color,scale||2.4,0.8);
  gl.material.color.setHex(color);gl.material.opacity=0.8;
  gl.scale.set(scale||2.4,scale||2.4,1);
  gl.position.set(x,y,z);fxGroup.add(gl);
  flashes.push({mesh:gl,t:0,life:life||0.22,base:scale||2.4});
}
function muzzleFlash(x,y,z,color){
  flashAt(x,y,z,color||0xffc98a,1.7,0.14);
  burst(x,y,z,0xffe9a8,4,1.5,1.2,{life:0.3,size:0.9});
}
var beamGeo=null, beamPool=[];
function lightBeam(x,z,color){
  if(beams.length>10)return; /* cap: hero deploys cannot stack beams */
  if(!beamGeo)beamGeo=new THREE.CylinderGeometry(0.55,1.05,9,18,1,true);
  var m=beamPool.pop();
  if(!m)m=new THREE.Mesh(beamGeo,
    new THREE.MeshBasicMaterial({color:0xffd21c,transparent:true,opacity:0.5,
      side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
  m.material.color.setHex(color||0xffd21c);m.material.opacity=0.5;
  m.scale.set(1,1,1);
  m.position.set(x,4.5,z);m.renderOrder=12;fxGroup.add(m);
  beams.push({mesh:m,t:0,life:0.85});
  flashAt(x,1,z,color||0xffd21c,4.2,0.5);
}
/* floating combat text (DOM, pooled): only big hits / heals / stars */
var dmgPool=[],_dmgV=new THREE.Vector3(),dmgActive=0;
function showFloatText(x,y,z,text,color,size){
  if(dmgActive>=14)return; /* DOM text cap: big battles stay smooth */
  var el=dmgPool.pop();
  if(!el){el=document.createElement("div");el.className="dmgNum";}
  var v=_dmgV.set(x,y,z).project(camera);
  if(v.z>1)return;
  el.textContent=text;
  el.style.color=color||"#fff";
  el.style.fontSize=(size||21)+"px";
  el.style.left=((v.x*0.5+0.5)*window.innerWidth)+"px";
  el.style.top=((-v.y*0.5+0.5)*window.innerHeight)+"px";
  dmgActive++;document.body.appendChild(el);
  el.classList.remove("dmgNum");void el.offsetWidth;el.classList.add("dmgNum");
  setTimeout(function(){dmgActive--;if(el.parentNode)el.parentNode.removeChild(el);
    if(dmgPool.length<16)dmgPool.push(el);},880);
}
var starSlamTimer=null;
function starSlam(label){
  var el=$("starSlam");
  $("starLabel").textContent=label||"STAR EARNED!";
  el.style.display="flex";
  el.classList.remove("slam");void el.offsetWidth;el.classList.add("slam");
  SFX.star();shake=Math.max(shake,0.22);
  clearTimeout(starSlamTimer);
  starSlamTimer=setTimeout(function(){el.style.display="none";},1280);
}
function updateFx(dt){
  if(particleMesh||particles.length){
    var pm=ensureParticleMesh();
    for(var i=particles.length-1;i>=0;i--){
      var p=particles[i];p.t+=dt;
      if(p.t>=p.life){particles[i]=particles[particles.length-1];particles.pop();
        if(particlePool.length<PARTICLE_CAP)particlePool.push(p);continue;}
      p.vy-=p.grav*dt;
      if(p.drag){var dr=Math.max(0,1-p.drag*dt);p.vx*=dr;p.vz*=dr;}
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
      if(p.y<0.08){p.y=0.08;p.vy*=-0.35;}
      p.rx+=p.spin*dt;p.ry+=p.spin*0.7*dt;
    }
    for(var pi=0;pi<particles.length;pi++){
      var q=particles[pi],pk=q.t/q.life;
      var sc=q.grow?q.size*(0.5+pk*q.grow)*(pk>0.72?Math.max(0.05,(1-pk)/0.28):1)
                   :q.size*Math.max(0.01,1-pk);
      _pDummy.position.set(q.x,q.y,q.z);
      _pDummy.rotation.set(q.rx,q.ry,0);
      _pDummy.scale.setScalar(Math.max(0.01,sc));
      _pDummy.updateMatrix();
      pm.setMatrixAt(pi,_pDummy.matrix);
      pm.setColorAt(pi,_pColor.setRGB(q.r,q.g,q.b));
    }
    pm.count=particles.length;
    pm.instanceMatrix.needsUpdate=true;
    if(pm.instanceColor)pm.instanceColor.needsUpdate=true;
  }
  for(var dc=decals.length-1;dc>=0;dc--){
    var de=decals[dc];de.t+=dt;
    if(de.t>de.life-2)de.mesh.material.opacity=0.5*Math.max(0,(de.life-de.t)/2);
    if(de.t>=de.life){fxGroup.remove(de.mesh);
      if(decalPool.length<26)decalPool.push(de.mesh);decals[dc]=decals[decals.length-1];decals.pop();}
  }
  for(var fl=flashes.length-1;fl>=0;fl--){
    var fo=flashes[fl];fo.t+=dt;
    var fk=Math.min(1,fo.t/fo.life);
    var fs=fo.base*(0.6+fk*1.15);fo.mesh.scale.set(fs,fs,1);
    fo.mesh.material.opacity=0.8*(1-fk);
    if(fk>=1){fxGroup.remove(fo.mesh);
      if(flashPool.length<20)flashPool.push(fo.mesh);flashes[fl]=flashes[flashes.length-1];flashes.pop();}
  }
  for(var bm=beams.length-1;bm>=0;bm--){
    var bo2=beams[bm];bo2.t+=dt;
    var bk2=Math.min(1,bo2.t/bo2.life);
    bo2.mesh.material.opacity=0.5*(1-bk2);
    bo2.mesh.scale.x=bo2.mesh.scale.z=1+bk2*1.6;
    if(bk2>=1){fxGroup.remove(bo2.mesh);
      if(beamPool.length<10)beamPool.push(bo2.mesh);beams[bm]=beams[beams.length-1];beams.pop();}
  }
  for(var j=projectiles.length-1;j>=0;j--){
    var pr=projectiles[j];
    /* One bad projectile must never freeze or error the whole raid:
       validate its shape, and skip + remove it if anything is off. */
    try{
      if(!pr||!pr.mesh||!pr.from||!pr.to||
         !isFinite(pr.from.x)||!isFinite(pr.from.z)||
         !isFinite(pr.to.x)||!isFinite(pr.to.z)||!isFinite(pr.t))
        throw new Error("bad projectile shape");
      if(!isFinite(pr.dur)||pr.dur<=0)pr.dur=0.4;
      pr.t+=dt;
      var k=Math.min(1,pr.t/pr.dur);
      var target=null;
      if(typeof pr.getTarget==="function"){
        try{target=pr.getTarget();}
        catch(gtErr){target=null;pr.getTarget=null;}
      }else if(pr.getTarget&&isFinite(pr.getTarget.x)&&isFinite(pr.getTarget.z)){
        target=pr.getTarget; /* a fixed point passed instead of a tracker */
      }else if(pr.getTarget){
        pr.getTarget=null; /* e.g. an opts object in the wrong slot: ignore */
      }
      if(target&&isFinite(target.x)&&isFinite(target.z))
        pr.to.set(target.x,isFinite(target.y)?target.y:pr.to.y,target.z);
      pr.mesh.position.lerpVectors(pr.from,pr.to,k);
      pr.mesh.position.y+=Math.sin(k*Math.PI)*(isFinite(pr.arc)?pr.arc:0.7);
      if(pr.ring){var rk2=1-k*0.55;pr.ring.scale.set(rk2*1.7,rk2*1.7,1);
        pr.ring.material.opacity=0.35+k*0.6;}
      if(pr.trail){pr.trailT-=dt;
        if(pr.trailT<=0){pr.trailT=0.028;
          burst(pr.mesh.position.x,pr.mesh.position.y,pr.mesh.position.z,pr.trail,2,0.5,0.7);}}
      if(pr.mesh.lookAt)pr.mesh.lookAt(pr.to.x,pr.to.y,pr.to.z);
      if(k>=1){
        projectiles[j]=projectiles[projectiles.length-1];projectiles.pop();
        try{disposeProjectile(pr);}catch(dpErr2){}
        if(typeof pr.onHit==="function"){
          try{pr.onHit();}
          catch(hitErr){if(window.console)console.warn("Projectile hit failed",hitErr);}
        }
        pr.onHit=null;pr.getTarget=null;
        if(projObjPool.length<64)projObjPool.push(pr);
      }
    }catch(prErr){
      projectiles[j]=projectiles[projectiles.length-1];projectiles.pop();
      try{disposeProjectile(pr);}catch(dpErr){}
      if(window.console)console.warn("Dropped bad projectile",prErr);
    }
  }
  for(var bl=bolts.length-1;bl>=0;bl--){
    var bo=bolts[bl];bo.t+=dt;
    var bk=Math.max(0,1-bo.t/bo.life);
    if(bo.mats)for(var mi=0;mi<bo.mats.length;mi++)bo.mats[mi].opacity=bk*0.95;
    if(bo.grp.userData.ring){
      var rs=1+(1-bk)*3.2;bo.grp.userData.ring.scale.set(rs,rs,1);
    }
    if(bo.t>=bo.life){fxGroup.remove(bo.grp);
      bo.grp.traverse(function(o){
        if(o.isMesh)o.geometry.dispose();
        if(o.material)o.material.dispose();});
      bolts[bl]=bolts[bolts.length-1];bolts.pop();}
  }
  for(var sl=slashes.length-1;sl>=0;sl--){
    var so=slashes[sl];so.t+=dt;
    var sk=Math.min(1,so.t/so.life);
    so.mesh.scale.setScalar(so.base*(0.65+sk*0.75));
    so.mesh.rotation.z=so.z0+sk*1.7*so.dir;
    so.mesh.material.opacity=0.92*(1-sk);
    if(sk>=1){fxGroup.remove(so.mesh);
      if(slashPool.length<40)slashPool.push(so.mesh);slashes[sl]=slashes[slashes.length-1];slashes.pop();}
  }
  for(var sr=shockRings.length-1;sr>=0;sr--){
    var ro=shockRings[sr];ro.t+=dt;
    var rk=Math.min(1,ro.t/ro.life);
    var rr=0.3+rk*ro.maxR;ro.mesh.scale.set(rr,rr,1);
    ro.mesh.material.opacity=0.85*(1-rk);
    if(rk>=1){fxGroup.remove(ro.mesh);
      if(shockPool.length<40)shockPool.push(ro.mesh);shockRings[sr]=shockRings[shockRings.length-1];shockRings.pop();}
  }
  for(var d=dying.length-1;d>=0;d--){
    var dy=dying[d];dy.t+=dt;
    var kk=Math.min(1,dy.t/(dy.dur||0.7));
    var ease=kk*kk;
    dy.mesh.scale.y=Math.max(0.05,(1-ease))*dy.baseScale;
    dy.mesh.position.y=(dy.baseY||0)-ease*(dy.sink||0.35);
    dy.mesh.rotation.z=ease*(dy.tilt||0.16)*dy.dir;
    if(dy.dust&&kk<0.8&&Math.random()<0.5)
      dustBurst(dy.mesh.position.x,dy.mesh.position.z,2,dy.big);
    if(kk>=1){dy.mesh.visible=false;dying[d]=dying[dying.length-1];dying.pop();}
  }
}
function boltSegment(a,b,r,color){
  var dir=new THREE.Vector3().subVectors(b,a), len=dir.length();
  var m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*0.7,len,6),
    new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:0.95,depthWrite:false}));
  m.position.copy(a).addScaledVector(dir,0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
  m.renderOrder=12;
  return m;
}
function boltMats(grp){var ms=[];grp.traverse(function(o){
  if(o.material&&ms.indexOf(o.material)<0)ms.push(o.material);});return ms;}
function makeBolt(x,z,big){
  var grp=new THREE.Group();
  var pts=[], y=big?11:6, px=x+(Math.random()-0.5)*1.6, pz=z+(Math.random()-0.5)*1.6;
  var steps=big?7:5;
  for(var i=0;i<=steps;i++){
    var k=i/steps;
    pts.push(new THREE.Vector3(
      px+(x-px)*k+(i>0&&i<steps?(Math.random()-0.5)*(big?1.5:0.8):0),
      y*(1-k),
      pz+(z-pz)*k+(i>0&&i<steps?(Math.random()-0.5)*(big?1.5:0.8):0)));
  }
  for(var j=0;j<steps;j++){
    grp.add(boltSegment(pts[j],pts[j+1],big?0.14:0.07,0xfff3b0));
    grp.add(boltSegment(pts[j],pts[j+1],big?0.06:0.03,0xffffff));
  }
  if(big){
    var gl=glowSprite(0xffe97a,7,0.85);gl.position.set(x,1.2,z);grp.add(gl);
    var ring=new THREE.Mesh(new THREE.RingGeometry(0.4,1,28),
      new THREE.MeshBasicMaterial({color:0xffd21c,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false}));
    ring.rotation.x=-Math.PI/2;ring.position.set(x,0.14,z);ring.renderOrder=11;grp.add(ring);
    grp.userData.ring=ring;
  }
  mergeStatic(grp,grp.userData.ring?[grp.userData.ring]:null,
    {strength:0,uniqueMaterial:true});
  fxGroup.add(grp);
  bolts.push({grp:grp,t:0,life:big?0.5:0.32,mats:boltMats(grp)});
  return grp;
}
function makeArc(from,to){
  if(bolts.length>22)return;
  var grp=new THREE.Group(), pts=[from.clone()];
  for(var i=1;i<4;i++){
    var k=i/4;
    pts.push(new THREE.Vector3(
      from.x+(to.x-from.x)*k+(Math.random()-0.5)*0.7,
      from.y+(to.y-from.y)*k+(Math.random()-0.5)*0.5,
      from.z+(to.z-from.z)*k+(Math.random()-0.5)*0.7));
  }
  pts.push(to.clone());
  for(var j=0;j<4;j++)grp.add(boltSegment(pts[j],pts[j+1],0.05,0xffe97a));
  mergeStatic(grp,null,{strength:0,uniqueMaterial:true});
  fxGroup.add(grp);
  bolts.push({grp:grp,t:0,life:0.22,mats:boltMats(grp)});
}
function makeBeam(from,to,color){
  if(bolts.length>22)return;
  var grp=new THREE.Group();
  grp.add(boltSegment(from,to,0.075,color));
  grp.add(boltSegment(from,to,0.032,0xffffff));
  var gl=glowSprite(color,1.35,0.72);gl.position.copy(to);grp.add(gl);
  mergeStatic(grp,null,{strength:0,uniqueMaterial:true});
  fxGroup.add(grp);
  bolts.push({grp:grp,t:0,life:0.34,mats:boltMats(grp)});
}
var confettiPool=[];
function confetti(){
  var cols=["#ffd21c","#ff4fa3","#19d3c5","#9b5de5","#ff8a5c","#2ee6a8"];
  var n=qualityMode==="low"||qualityStep>=2?24:qualityStep===1?44:70;
  for(var i=0;i<n;i++){
    var d=confettiPool.pop();
    if(!d){d=document.createElement("div");d.className="confettiPiece";}
    d.style.left=(Math.random()*100)+"vw";
    d.style.background=cols[i%cols.length];
    d.style.animationDuration=(1.8+Math.random()*1.8)+"s";
    d.style.animationDelay=(Math.random()*0.7)+"s";
    d.style.transform="rotate("+(Math.random()*360)+"deg)";
    document.body.appendChild(d);
    (function(el){setTimeout(function(){el.remove();
      if(confettiPool.length<70)confettiPool.push(el);},4600);})(d);
  }
}
var arrowPool=[], projPool=[], slashPool=[], shockPool=[], projObjPool=[];
var projGeo=null, arrowTpl=null;
function disposeProjectile(pr){
  if(!pr)return;
  if(pr.mesh){
    fxGroup.remove(pr.mesh);
    if(pr.arrow){if(arrowPool.length<48)arrowPool.push(pr.mesh);}
    else if(projPool.length<48)projPool.push(pr.mesh);
    pr.mesh=null;
  }
  if(pr.ring){
    fxGroup.remove(pr.ring);
    if(shockPool.length<40)shockPool.push(pr.ring);
    pr.ring=null;
  }
}
function shoot(from,to,color,size,arc,dur,onHit,getTarget,opts){
  if(!opts||typeof opts!=="object")opts={};
  /* Defensive shape check: getTarget must be a tracker function or null.
     A fixed point becomes a static tracker; anything else in that slot
     (e.g. an opts object passed one argument early) is recovered as opts
     instead of crashing the raid mid-flight. */
  if(getTarget&&typeof getTarget!=="function"){
    if(isFinite(getTarget.x)&&isFinite(getTarget.z)){
      var staticTarget={x:getTarget.x,
        y:isFinite(getTarget.y)?getTarget.y:0.8,z:getTarget.z};
      getTarget=function(){return staticTarget;};
    }else{
      if(!opts.trail&&!opts.arrow&&!opts.glow&&!opts.targetRing)opts=getTarget;
      getTarget=null;
    }
  }
  if(typeof onHit!=="function")onHit=null;
  if(!from||!isFinite(from.x)||!isFinite(from.z))return;
  if(!to||!isFinite(to.x)||!isFinite(to.z))to=from;
  if(typeof from.clone!=="function")
    from=new THREE.Vector3(from.x,isFinite(from.y)?from.y:1,from.z);
  if(typeof to.clone!=="function")
    to=new THREE.Vector3(to.x,isFinite(to.y)?to.y:0.8,to.z);
  if(!isFinite(dur)||dur<=0)dur=0.4;
  if(!isFinite(arc))arc=0.7;
  if(!isFinite(size)||size<=0)size=0.18;
  var m;
  if(opts.arrow){
    m=arrowPool.pop();
    if(!m){
      if(!arrowTpl){arrowTpl=makeArrow();mergeStatic(arrowTpl,null,{strength:0});}
      m=arrowTpl.clone(true);
    }
    m.scale.setScalar(1.15);m.rotation.set(0,0,0);
  }else{
    m=projPool.pop();
    if(!m){
      if(!projGeo)projGeo=new THREE.SphereGeometry(1,8,7);
      m=new THREE.Mesh(projGeo,mat(color,0.3,0,color));
      m.castShadow=false;
    }
    /* no glow sprite child: one draw call per projectile (trail particles
       carry the glow look); glow shots render slightly larger instead */
    m.material=mat(color,0.3,0,color);
    m.scale.setScalar(size*(opts.glow?1.45:1));m.rotation.set(0,0,0);
  }
  m.position.copy(from);fxGroup.add(m);
  var ring=null;
  if(opts.targetRing){
    ring=shockPool.pop();
    if(!ring)ring=new THREE.Mesh(shockGeo||(shockGeo=new THREE.RingGeometry(0.8,1,34)),
      new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.4,
        side:THREE.DoubleSide,depthWrite:false}));
    ring.material.color.setHex(opts.targetRing);ring.material.opacity=0.4;
    ring.rotation.x=-Math.PI/2;ring.position.set(to.x,0.13,to.z);ring.renderOrder=11;
    ring.scale.set(1.7,1.7,1);fxGroup.add(ring);
    scorchDecal(to.x,to.z,0.85,0x1a0f33);
  }
  var pr=projObjPool.pop()||{};
  pr.mesh=m;pr.arrow=!!opts.arrow;
  pr.from=(pr.from||new THREE.Vector3()).copy(from);
  pr.to=(pr.to||new THREE.Vector3()).copy(to);
  pr.t=0;pr.dur=dur;pr.arc=arc;pr.onHit=onHit;pr.getTarget=getTarget;
  pr.trail=opts.trail||0;pr.trailT=0;pr.ring=ring;
  projectiles.push(pr);
}
var slashGeo=null;
function slashArc(x,y,z,angle,color,base){
  if(slashes.length>40)return;
  if(!slashGeo)slashGeo=new THREE.RingGeometry(0.62,1.3,26,1,-0.35,2.0);
  var m=slashPool.pop();
  if(!m)m=new THREE.Mesh(slashGeo,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,
    opacity:0.92,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
  m.material.color.setHex(color);m.material.opacity=0.92;
  m.position.set(x,y,z);m.rotation.set(0,angle,0.85);m.renderOrder=12;
  fxGroup.add(m);
  slashes.push({mesh:m,t:0,life:0.3,base:base||1.25,z0:0.85,dir:1});
}
var shockGeo=null;
function shockRing(x,z,color,maxR,y){
  if(shockRings.length>40)return;
  if(!shockGeo)shockGeo=new THREE.RingGeometry(0.8,1,34);
  var m=shockPool.pop();
  if(!m)m=new THREE.Mesh(shockGeo,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,
    opacity:0.85,side:THREE.DoubleSide,depthWrite:false}));
  m.material.color.setHex(color);m.material.opacity=0.85;
  m.rotation.x=-Math.PI/2;m.position.set(x,y||0.14,z);m.renderOrder=11;
  fxGroup.add(m);
  shockRings.push({mesh:m,t:0,life:0.45,maxR:maxR||2.2});
}

