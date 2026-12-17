/* Aoi Kingdom — Queen/villager/hero/pet 3D models
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- chibi-anime characters: Queen, troops, dragon, villagers ---------- */
var villagers=[], campFigures=[], campProps=[], homeHero=null, homeDragon=null, villagerCache={};
var homeWarden=null, homeRam=null, patrolGuards=[], homeHeroes={}, homePets={};
function blobShadow(parent,r){
  /* Phase 6: the plane itself is hidden — every character's blob shadow
     is drawn by one shared InstancedMesh (updateBlobShadows). This mesh
     remains as the position/radius record the game already adjusts. */
  var m=new THREE.Mesh(new THREE.PlaneGeometry(r*2.7,r*2.7),
    new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,opacity:0.95,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.y=0.03;m.renderOrder=2;m.userData.noTex=true;
  m.name="blobShadow";m.userData.r=r;m.visible=false;
  parent.add(m);return m;
}
var basicCache={};
function basicMat(color,opacity){
  var key=color+"|"+(opacity==null?1:opacity);
  if(!basicCache[key])basicCache[key]=new THREE.MeshBasicMaterial({color:color,
    transparent:opacity!=null&&opacity<1,opacity:opacity==null?1:opacity,depthWrite:opacity==null||opacity>=1});
  return basicCache[key];
}
var dsCache={};
function smatDS(color,rough){
  var key=color+"|"+(rough||0.7);
  if(!dsCache[key]){var m=smat(color,rough).clone();m.side=THREE.DoubleSide;dsCache[key]=m;}
  return dsCache[key];
}
function cmesh(parent,geo,color,x,y,z,rough,emissive){
  var m=new THREE.Mesh(geo,smat(color,rough==null?0.66:rough,emissive));
  m.position.set(x,y,z);m.castShadow=false;m.receiveShadow=false;m.userData.noTex=true;
  parent.add(m);return m;
}
function ball(parent,r,x,y,z,color,sx,sy,sz,rough,emissive){
  var m=cmesh(parent,cachedGeo("usph",function(){return new THREE.SphereGeometry(1,16,12);}),
    color,x,y,z,rough,emissive);
  m.scale.set(r*(sx||1),r*(sy||1),r*(sz||1));return m;
}
function ballB(parent,r,x,y,z,color,sx,sy,sz,opacity){
  var m=new THREE.Mesh(cachedGeo("usph",function(){return new THREE.SphereGeometry(1,16,12);}),
    basicMat(color,opacity));
  m.position.set(x,y,z);m.scale.set(r*(sx||1),r*(sy||1),r*(sz||1));
  m.userData.noTex=true;parent.add(m);return m;
}
function caps(parent,r,len,x,y,z,color,rough){
  return cmesh(parent,cachedGeo("cap"+r+","+len,function(){return new THREE.CapsuleGeometry(r,len,4,12);}),
    color,x,y,z,rough);
}
function cbox(parent,w,h,d,x,y,z,color,rough,emissive){
  return cmesh(parent,cachedGeo("b"+w+","+h+","+d,function(){return new THREE.BoxGeometry(w,h,d);}),
    color,x,y,z,rough,emissive);
}
function ccyl(parent,rt,rb,h,x,y,z,color,seg,rough){
  return cmesh(parent,cachedGeo("c"+rt+","+rb+","+h+","+(seg||14),function(){
    return new THREE.CylinderGeometry(rt,rb,h,seg||14);}),color,x,y,z,rough);
}
function ccone(parent,r,h,x,y,z,color,seg,rough,emissive){
  return cmesh(parent,cachedGeo("k"+r+","+h+","+(seg||12),function(){
    return new THREE.ConeGeometry(r,h,seg||12);}),color,x,y,z,rough,emissive);
}
function ctorus(parent,R,t,x,y,z,color,arc,rough,emissive){
  return cmesh(parent,cachedGeo("tor"+R+","+t+","+(arc||6.283),function(){
    return new THREE.TorusGeometry(R,t,8,20,arc||Math.PI*2);}),color,x,y,z,rough,emissive);
}
function extr(parent,pts,depth,color,x,y,z,bevel,rough,emissive){
  var shape=new THREE.Shape();
  pts.forEach(function(p,i){if(i===0)shape.moveTo(p[0],p[1]);else shape.lineTo(p[0],p[1]);});
  shape.closePath();
  var bv=bevel==null?0.025:bevel;
  var geo=new THREE.ExtrudeGeometry(shape,{depth:depth,bevelEnabled:bv>0,
    bevelThickness:bv,bevelSize:bv,bevelSegments:1,steps:1});
  geo.translate(0,0,-depth/2);
  return cmesh(parent,geo,color,x,y,z,rough,emissive);
}
function tubeBetween(parent,ax,ay,az,bx,by,bz,r,color,rough){
  var a=new THREE.Vector3(ax,ay,az),b=new THREE.Vector3(bx,by,bz);
  var dir=new THREE.Vector3().subVectors(b,a),len=dir.length();
  var m=cmesh(parent,cachedGeo("tb"+r+","+len.toFixed(3),function(){
    return new THREE.CylinderGeometry(r,r,len,8);}),color,0,0,0,rough);
  m.position.copy(a).addScaledVector(dir,0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
  return m;
}
function sakuraFlower(parent,x,y,z,s,petal,center){
  var g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
  for(var i=0;i<5;i++){
    var a=i/5*Math.PI*2-Math.PI/2;
    var p=ball(g,0.09*s,Math.cos(a)*0.1*s,Math.sin(a)*0.1*s,0,petal||0xffc2da,0.85,1.15,0.45,0.7);
    p.rotation.z=a+Math.PI/2;
  }
  ball(g,0.055*s,0,0,0.045*s,center||0xffd21c,1,1,0.7,0.4);
  return g;
}
/* anime face on a head group (head centre = origin, radius ~0.42) */
function addFace(headG,o){
  var eye=o.eye||0x4a2a6b;
  [-1,1].forEach(function(side){
    ball(headG,0.09,side*0.4,-0.04,0,o.skin,0.42,0.82,0.68,0.6); // ear
    ballB(headG,0.096,side*0.155,0.01,0.352,eye,0.88,1.32,0.42); // iris
    ballB(headG,0.047,side*0.155,0.0,0.388,0x1c1030,0.82,1.22,0.4); // pupil
    ballB(headG,0.03,side*0.155-0.032,0.062,0.41,0xffffff,1,1,0.5); // shine
    ballB(headG,0.016,side*0.155+0.03,-0.055,0.408,0xffffff,1,1,0.5);
    var lash=ctorus(headG,0.092,0.02,side*0.155,0.035,0.375,0x2a1a3a,Math.PI*0.95,0.6);
    lash.rotation.z=Math.PI*0.02;lash.scale.set(0.92,1.28,1);
    var brow=caps(headG,0.017,0.085,side*0.16,0.205,0.365,o.brow||o.hair,0.8);
    brow.rotation.z=Math.PI/2+(o.browStyle==="determined"?-side*0.42:side*0.14);
    brow.rotation.y=side*0.25;
    ballB(headG,0.082,side*0.245,-0.11,0.315,0xff8fab,1.4,0.58,0.3,0.78); // blush
  });
  ball(headG,0.022,0,-0.07,0.415,0xe8a87e,0.8,1,0.7,0.6); // nose
  if(o.mouth==="open"){
    ballB(headG,0.045,0,-0.165,0.385,0x8a3a44,1.05,0.78,0.35);
    ballB(headG,0.028,0,-0.185,0.4,0xff8fa8,1.1,0.55,0.3);
  }else if(o.mouth==="grin"){
    var gm=ctorus(headG,0.055,0.016,0,-0.13,0.39,0xa34a3c,Math.PI*0.9,0.6);
    gm.rotation.z=Math.PI*1.05;
  }else{
    var sm=ctorus(headG,0.042,0.014,0,-0.135,0.395,0xb5503c,Math.PI*0.85,0.6);
    sm.rotation.z=Math.PI*1.07;
  }
}
var FRINGE_PTS=[[-0.115,0.02],[0.115,0.02],[0.06,-0.2],[0,-0.31],[-0.06,-0.2]];
var HAIRBACK_PTS=[[-0.33,0.12],[-0.45,-0.28],[-0.4,-0.78],[-0.47,-1.16],[-0.25,-1.0],[-0.16,-1.34],
  [0,-1.07],[0.16,-1.34],[0.25,-1.0],[0.47,-1.16],[0.4,-0.78],[0.45,-0.28],[0.33,0.12],[0,0.24]];
var TAIL_PTS=[[-0.17,0.04],[0.17,0.04],[0.25,-0.42],[0.15,-0.94],[0,-1.14],[-0.15,-0.94],[-0.25,-0.42]];
function addHair(rig,headG,o){
  var hair=o.hair, light=o.hairLight||hair, style=o.hairStyle||"long";
  var hairBack=null;
  if(style!=="cap"&&style!=="hat"){
    ball(headG,0.455,0,0.17,-0.13,hair,1.0,0.88,1.0,0.72); // main cap, pulled back
    ball(headG,0.38,0,0.36,-0.18,light,0.9,0.55,0.9,0.72); // top shine mass
  }
  if(o.fringe!==false&&style!=="cap"&&style!=="hat"&&style!=="none"){
    [-0.27,-0.09,0.09,0.27].forEach(function(fx,i){
      var f=caps(headG,0.088,0.2,fx,0.33,0.33,i%2?hair:light,0.72);
      f.rotation.x=0.32;f.rotation.z=(i-1.5)*-0.14;
      var ft=ccone(headG,0.082,0.2,fx+(i-1.5)*0.02,0.13,0.38,i%2?hair:light,9,0.72);
      ft.rotation.x=Math.PI-0.25;
    });
  }
  if(style==="long"||style==="queen"){
    hairBack=new THREE.Group();hairBack.position.set(0,1.84,-0.32);rig.add(hairBack);
    extr(hairBack,HAIRBACK_PTS,0.3,hair,0,0,0,0.05,0.72);
    [-0.27,0,0.27].forEach(function(sx){
      var strand=caps(hairBack,0.13,0.68,sx,-0.58,-0.06,hair,0.72);
      strand.rotation.x=0.06;
    });
    var st1=extr(hairBack,HAIRBACK_PTS,0.05,light,-0.17,0.02,-0.12,0.02,0.72);
    st1.scale.set(0.42,0.82,1);
    var st2=extr(hairBack,HAIRBACK_PTS,0.05,light,0.18,0.02,-0.12,0.02,0.72);
    st2.scale.set(0.38,0.74,1);
    [-1,1].forEach(function(side){ // side locks to chest
      var lock=caps(rig,0.125,0.52,side*0.43,1.3,0.1,hair,0.72);
      lock.rotation.z=side*0.1;
      var tip=ccone(rig,0.1,0.3,side*0.45,0.86,0.1,hair,10,0.72);tip.rotation.x=Math.PI;
      ball(rig,0.07,side*0.4,1.58,0.14,light,1,1.3,1,0.72);
    });
    if(style==="queen"){
      var ahoge=ctorus(headG,0.15,0.032,0.05,0.52,-0.02,hair,Math.PI*1.25,0.72);
      ahoge.rotation.z=0.5;ahoge.rotation.y=0.4;
    }
  }else if(style==="twin"){
    hairBack=new THREE.Group();hairBack.position.set(0,1.88,-0.04);rig.add(hairBack);
    [-1,1].forEach(function(side){
      var tg=new THREE.Group();tg.position.set(side*0.46,0,0);tg.rotation.z=-side*0.17;hairBack.add(tg);
      ball(tg,0.2,0,-0.02,0,hair,0.95,1.05,0.95,0.72);
      caps(tg,0.16,0.52,0,-0.44,0,hair,0.72);
      var streak=caps(tg,0.075,0.44,side*0.1,-0.42,-0.09,light,0.72);
      streak.rotation.z=side*0.08;
      var ttip=ccone(tg,0.15,0.34,0,-0.94,0,hair,10,0.72);ttip.rotation.x=Math.PI;
      ball(tg,0.11,0,0.1,0.05,0xffd21c,1,0.8,1,0.4); // tie
      ball(rig,0.14,side*0.43,1.68,0.08,hair,0.85,1.3,0.95,0.72);
    });
  }else if(style==="bun"){
    ball(headG,0.2,0,0.42,-0.24,hair,1,0.92,1,0.72);
    ball(headG,0.09,0.13,0.52,-0.14,0xffd21c,1,1,1,0.4);
    var pin=caps(headG,0.02,0.3,0,0.46,-0.2,0xff4fa3,0.5);
    pin.rotation.z=Math.PI/2.4;
    [-1,1].forEach(function(side){
      var wisp=caps(rig,0.07,0.3,side*0.4,1.42,0.08,hair,0.72);wisp.rotation.z=side*0.12;
    });
    hairBack=new THREE.Group();hairBack.position.set(0,1.84,-0.34);rig.add(hairBack);
    ball(hairBack,0.3,0,-0.3,0,hair,1.25,1.35,0.85,0.72);
    caps(hairBack,0.11,0.3,-0.2,-0.62,0,hair,0.72);
    caps(hairBack,0.11,0.3,0.2,-0.62,0,hair,0.72);
  }else if(style==="ponytail"){
    hairBack=new THREE.Group();hairBack.position.set(0,1.9,-0.32);rig.add(hairBack);
    ball(hairBack,0.21,0,0,0,hair,0.95,1.05,0.95,0.72);
    var pt=caps(hairBack,0.185,0.58,0,-0.5,-0.05,hair,0.72);pt.rotation.x=0.1;
    var ptip=ccone(hairBack,0.16,0.36,0,-1.02,-0.1,hair,10,0.72);ptip.rotation.x=Math.PI-0.1;
    caps(hairBack,0.08,0.5,0.11,-0.48,-0.13,light,0.72);
    ball(hairBack,0.12,0,0.12,0.06,0xff4fa3,1,0.8,1,0.5);
  }else if(style==="spiky"){
    for(var i=-2;i<=2;i++){
      var spike=ccone(headG,0.13,0.42,i*0.17,0.52,-0.05+Math.abs(i)*-0.03,i%2?hair:light,8,0.72);
      spike.rotation.z=-i*0.34;spike.rotation.x=-0.16;
    }
  }else if(style==="cap"){
    ball(headG,0.43,0,0.12,-0.08,hair,1,0.92,1,0.75);
    [-1,1].forEach(function(side){
      caps(headG,0.09,0.22,side*0.4,-0.12,0.02,hair,0.75);
    });
    var dome=ball(headG,0.46,0,0.24,-0.05,o.capColor||0xf0442e,1,0.68,1,0.75);
    ball(headG,0.3,0,0.34,0.08,0xffffff,0.62,0.5,1,0.75);
    var brim=extr(headG,[[-0.34,0],[0.34,0],[0.27,-0.36],[0,-0.45],[-0.27,-0.36]],0.05,
      o.capColor||0xf0442e,0,0.26,0.4,0.02,0.75);
    brim.rotation.x=-Math.PI/2+0.16;
    ball(headG,0.055,0,0.55,-0.05,0x2a1a3a,1,0.7,1,0.7);
    ccyl(headG,0.465,0.465,0.1,0,0.22,-0.05,0xffffff,18,0.75);
  }else if(style==="hat"){
    ball(headG,0.43,0,0.14,-0.06,hair,1,0.92,1,0.75);
    [-1,1].forEach(function(side){
      var braid=caps(rig,0.075,0.34,side*0.4,1.36,0.06,hair,0.75);braid.rotation.z=side*0.14;
      ball(rig,0.06,side*0.44,1.12,0.06,0xff4fa3,1,1,1,0.6);
    });
    ccyl(headG,0.58,0.6,0.045,0,0.34,0,0xf2d98a,22,0.85);
    ball(headG,0.4,0,0.36,-0.02,0xf7e3ae,1,0.66,1,0.85);
    var band=ctorus(headG,0.4,0.045,0,0.36,-0.02,0xff6fae,Math.PI*2,0.7);
    band.rotation.x=Math.PI/2;band.scale.set(1,1,1);
    sakuraFlower(headG,0.34,0.44,0.28,0.85);
  }
  return hairBack;
}
function addCape(rig,color,trim,len,wid){
  var cape=new THREE.Group();cape.position.set(0,1.14,-0.27);cape.rotation.x=0.09;rig.add(cape);
  var pts=[[-0.3,0],[0.3,0],[0.44,-0.72],[0.35,-1.04],[0.17,-0.87],[0,-1.13],
           [-0.17,-0.87],[-0.35,-1.04],[-0.44,-0.72]];
  var cloth=extr(cape,pts,0.11,color,0,0,0,0.025,0.85);
  cloth.scale.set(wid||1,len||1,1);
  [[-0.35,-1.04],[0,-1.13],[0.35,-1.04]].forEach(function(p){
    ball(cape,0.055,p[0]*(wid||1),p[1]*(len||1),-0.04,trim,1,1,0.7,0.4);
  });
  var emblem=crystal(cape,0.13,0,-0.42*(len||1),-0.09,trim);emblem.userData.noTex=true;
  [-1,1].forEach(function(side){ball(rig,0.075,side*0.24,1.12,0.24,trim,1,1,0.7,0.35);});
  cape.name="cape";
  return cape;
}
function makeSword(blade,guard,gem,len,wid,emissive){
  var g=new THREE.Group();
  ccyl(g,0.045,0.05,0.28,0,0,0,0x5b3a20,10,0.8);
  ball(g,0.07,0,-0.17,0,gem,1,1,1,0.35);
  extr(g,[[-0.32,0],[ -0.13,0.1],[0,0.05],[0.13,0.1],[0.32,0],[0.13,-0.08],[0,-0.04],[-0.13,-0.08]],
    0.09,guard,0,0.17,0,0.025,0.32);
  extr(g,[[-wid,0.2],[wid,0.2],[wid*0.7,len*0.8],[0,len],[-wid*0.7,len*0.8]],
    0.055,blade,0,0,0,0.02,0.22,emissive);
  cbox(g,0.035,len*0.62,0.075,0,0.2+len*0.34,0,0xffffff,0.25,emissive);
  var gm=crystal(g,0.085,0,0.17,0.09,gem);gm.userData.noTex=true;
  return g;
}
var SHIELD_PTS=[[-0.34,0.4],[0.34,0.4],[0.37,0.04],[0.23,-0.34],[0,-0.54],[-0.23,-0.34],[-0.37,0.04]];
function makeShield(face,rim,emblem,inner){
  var g=new THREE.Group();
  var r=extr(g,SHIELD_PTS,0.06,rim,0,0,-0.02,0.03,0.35);r.scale.set(1.14,1.1,1);
  extr(g,SHIELD_PTS,0.09,face,0,0,0.02,0.03,0.5);
  var panel=extr(g,SHIELD_PTS,0.05,inner||face,0,0.02,0.08,0.02,0.55);
  panel.scale.set(0.7,0.72,1);
  var em=crystal(g,0.15,0,0.06,0.16,emblem);em.userData.noTex=true;
  [[-0.27,0.32],[0.27,0.32],[-0.2,-0.24],[0.2,-0.24]].forEach(function(p){
    ball(g,0.045,p[0],p[1],0.1,rim,1,1,0.7,0.35);
  });
  return g;
}
function makeBow(){
  var g=new THREE.Group();
  var arc=Math.PI*1.18,R=0.6;
  var limb=ctorus(g,R,0.045,0,0,0,0x8a5a33,arc,0.7);
  limb.rotation.z=-arc/2;
  var limb2=ctorus(g,R,0.026,0,0,0.035,0xb08968,arc,0.7);
  limb2.rotation.z=-arc/2;
  var tx=Math.cos(arc/2)*R,ty=Math.sin(arc/2)*R;
  tubeBetween(g,tx,ty,0,-0.14,0,0,0.013,0xf2ecff,0.6);
  tubeBetween(g,tx,-ty,0,-0.14,0,0,0.013,0xf2ecff,0.6);
  ccyl(g,0.06,0.06,0.3,R,0,0,0x6b4a2f,10,0.8);
  ball(g,0.07,tx,ty,0,0xffd21c,1,1,1,0.4);
  ball(g,0.07,tx,-ty,0,0xffd21c,1,1,1,0.4);
  sakuraFlower(g,tx+0.04,ty+0.05,0.06,0.8);
  return g;
}
function makeArrow(){
  var g=new THREE.Group();
  var shaft=ccyl(g,0.02,0.02,0.85,0,0,0,0xe8d8ae,7,0.7);shaft.rotation.x=Math.PI/2;
  var tip=ccone(g,0.055,0.18,0,0,0.51,0xdfe6f2,8,0.3);tip.rotation.x=Math.PI/2;
  [-0.5,0.5].forEach(function(a){
    var fl=cbox(g,0.02,0.16,0.24,0,0,-0.4,0xff4f8f,0.7);fl.rotation.z=a;
  });
  return g;
}
/* base chibi body: big head, short body, layered outfit */
function personMesh(o){
  var g=new THREE.Group(),rig=new THREE.Group();g.add(rig);rig.name="rig";
  blobShadow(g,0.58);
  var skin=o.skin,top=o.top,sleeve=o.sleeve||o.top;
  function leg(side){
    var pivot=new THREE.Group();pivot.position.set(side*0.16,0.6,0);rig.add(pivot);
    caps(pivot,0.105,0.26,0,-0.22,0,o.legColor||o.pants||0x4a3a6b,0.75);
    ccyl(pivot,0.125,0.135,0.13,0,-0.42,0,o.bootCuff||o.boot||0x6b4a2f,12,0.7);
    var boot=cbox(pivot,0.19,0.14,0.32,0,-0.49,0.06,o.boot||0x6b4a2f,0.65);
    ball(pivot,0.095,0,-0.51,0.2,o.boot||0x6b4a2f,1,0.72,1,0.65);
    if(o.bootTrim)ball(pivot,0.05,0,-0.46,0.17,o.bootTrim,1,0.8,0.6,0.4);
    return pivot;
  }
  var legL=leg(-1),legR=leg(1);legL.name="legL";legR.name="legR";
  if(o.skirt){
    var prof=[[0.19,1.05],[0.28,0.9],[0.41,0.68],[0.51,0.5],[0.53,0.45]].map(function(p){
      return new THREE.Vector2(p[0],p[1]);});
    var skirtGeo=new THREE.LatheGeometry(prof,18);
    var under=new THREE.Mesh(skirtGeo,smatDS(o.skirt2||o.skirt,0.8));
    under.scale.set(0.94,1,0.94);under.position.y=-0.055;under.userData.noTex=true;rig.add(under);
    var skirt=new THREE.Mesh(skirtGeo,smatDS(o.skirt,0.78));
    skirt.userData.noTex=true;rig.add(skirt);
    var hem=ctorus(rig,0.52,0.042,0,0.46,0,o.hem||0xffffff,Math.PI*2,0.7);
    hem.rotation.x=Math.PI/2;
  }
  var torso=caps(rig,0.3,0.4,0,0.92,0,top,0.72);torso.scale.set(1.1,1,0.86);
  ball(rig,0.29,0,1.06,0.02,top,1.14,0.8,0.88,0.72);
  var collar=ctorus(rig,0.19,0.06,0,1.2,0.01,o.collar||0xffffff,Math.PI*2,0.75);
  collar.rotation.x=Math.PI/2-0.25;
  ccyl(rig,0.295,0.31,0.12,0,0.66,0,o.belt||0x6b4a2f,16,0.75);
  cbox(rig,0.14,0.1,0.05,0,0.66,0.29,0xffc21c,0.35);
  if(o.apron){
    var ap=extr(rig,[[-0.2,0.24],[0.2,0.24],[0.26,-0.28],[0,-0.38],[-0.26,-0.28]],
      0.045,o.apron,0,0.86,0.24,0.025,0.85);
    ap.rotation.x=0.1;
    ball(rig,0.055,0,0.98,0.3,0xff6fae,1,1,0.6,0.6);
  }
  if(o.scarf){
    var sc=ctorus(rig,0.21,0.075,0,1.13,0,o.scarf,Math.PI*2,0.85);
    sc.rotation.x=Math.PI/2-0.2;
    var tail=extr(rig,[[-0.09,0],[0.09,0],[0.11,-0.42],[0,-0.52],[-0.11,-0.42]],
      0.04,o.scarf,0.16,1.06,0.22,0.02,0.85);
    tail.rotation.x=0.15;
  }
  function arm(side){
    var pivot=new THREE.Group();pivot.position.set(side*0.43,1.1,0);rig.add(pivot);
    ball(pivot,0.15,0,0.01,0,sleeve,1,0.92,1,0.72);
    var upper=caps(pivot,0.11,0.2,side*0.03,-0.18,0,sleeve,0.72);upper.rotation.z=side*0.12;
    ccyl(pivot,0.12,0.13,0.11,side*0.06,-0.34,0,o.cuff||0xffffff,12,0.7);
    var fore=caps(pivot,0.088,0.18,side*0.07,-0.45,0,o.forearm||skin,0.65);
    fore.rotation.z=side*0.1;
    ball(pivot,0.095,side*0.09,-0.6,0.01,skin,0.92,1.05,0.92,0.6);
    return pivot;
  }
  var armL=arm(-1),armR=arm(1);armL.name="armL";armR.name="armR";
  ccyl(rig,0.1,0.115,0.24,0,1.3,0,skin,12,0.6);
  var headG=new THREE.Group();headG.position.set(0,1.62,0);headG.name="headG";
  headG.scale.setScalar(0.86);rig.add(headG);
  ball(headG,0.42,0,0,0,skin,0.97,0.99,0.95,0.58);
  ball(headG,0.3,0,-0.2,0.09,skin,0.98,0.72,0.88,0.58);
  addFace(headG,o);
  var hairBack=addHair(rig,headG,o);
  if(hairBack)hairBack.name="hairBack";
  if(o.basket){
    var bk=new THREE.Group();bk.position.set(-0.1,-0.72,0.14);armL.add(bk);
    ccyl(bk,0.19,0.13,0.24,0,0,0,0xb08968,14,0.85);
    var rim=ctorus(bk,0.19,0.03,0,0.12,0,0x8a5a33,Math.PI*2,0.85);rim.rotation.x=Math.PI/2;
    var handle=ctorus(bk,0.17,0.025,0,0.12,0,0x8a5a33,Math.PI,0.85);
    ball(bk,0.085,-0.08,0.16,0.03,0xf0442e,1,0.92,1,0.55);
    ball(bk,0.08,0.07,0.17,-0.04,0x7ac74f,1,0.92,1,0.55);
    ball(bk,0.075,0.01,0.2,0.09,0xffc21c,1,0.92,1,0.55);
    ball(bk,0.045,0.1,0.24,0.05,0x37b58a,1.3,0.4,0.8,0.8);
  }
  g.userData={legL:legL,legR:legR,armL:armL,armR:armR,rig:rig,headG:headG,hairBack:hairBack,cape:null};
  g.scale.setScalar(o.scale||1.14);
  return g;
}
function addPauldron(rig,side,color,trim){
  ball(rig,0.21,side*0.38,1.13,0,color,1.18,0.78,1.18,0.35);
  ball(rig,0.17,side*0.42,1.03,0,color,1.15,0.7,1.15,0.35);
  var rim=ctorus(rig,0.19,0.032,side*0.42,1.0,0,trim,Math.PI*2,0.35);
  rim.rotation.x=Math.PI/2;
}
function addChestPlate(rig,plate,trim,emblem){
  var back=extr(rig,[[-0.27,0.24],[0.27,0.24],[0.31,-0.04],[0.17,-0.31],[0,-0.4],[-0.17,-0.31],[-0.31,-0.04]],
    0.09,trim,0,0.97,0.17,0.03,0.35);
  back.scale.set(1.1,1.08,1);back.rotation.x=-0.07;
  var front=extr(rig,[[-0.27,0.24],[0.27,0.24],[0.31,-0.04],[0.17,-0.31],[0,-0.4],[-0.17,-0.31],[-0.31,-0.04]],
    0.1,plate,0,0.97,0.2,0.03,0.32);
  front.rotation.x=-0.07;
  var em=crystal(rig,0.12,0,1.0,0.32,emblem);em.userData.noTex=true;
}
var troopCache={};
function troopMesh(kind){
  var cacheKey=isHeroKind(kind)?kind+"|"+equippedSkin(kind):kind;
  if(troopCache[cacheKey]){
    var cg=troopCache[cacheKey].clone(true);
    cg.userData={};
    ["legL","legR","armL","armR","rig","headG","hairBack","cape","wingL","wingR","tail"].forEach(function(n){
      cg.userData[n]=cg.getObjectByName(n)||null;
    });
    cg.userData.shadow=cg.getObjectByName("blobShadow")||null;
    return cg;
  }
  var built=troopMeshFresh(kind);
  /* role-colour base ring: troop type readable at phone size in a crowd.
     Added to rig before mergeCharacter so it folds into merged buckets
     (no extra draw call). Flying kinds skip it (ring would float). */
  var ROLE_RING={knight:0x3b82f6,archer:0xff4fa3,golem:0x19d3c5,healer:0x7CFC9a,
    bomber:0xff8a3c,rider:0xffd21c,wizard:0x9b5de5,giant:0x19d3c5,sapper:0xff8a3c,
    runner:0xffd21c,swordsman:0x3b82f6,thrower:0xff4fa3,paladin:0xffe97a,
    miner:0xb08a54,valkyrie:0xff6fae,hopper:0x7CFC9a,witch:0x5b32b8,
    bowler:0x8a76b8,imp:0x2a1040,titan:0x19d3c5,yeti:0xbdf3ff};
  var ringCol=ROLE_RING[kind]||(TROOPS[kind]&&TROOPS[kind].dark?0x7b2e8f:null);
  if(ringCol&&built.userData&&built.userData.rig){
    var rr=ctorus(built.userData.rig,0.52,0.045,0,0.07,0,ringCol,Math.PI*2,0.4,ringCol);
    rr.rotation.x=Math.PI/2;rr.userData.noTex=true;
  }
  mergeCharacter(built);
  built.userData={};
  built.traverse(function(o){if(o.geometry)o.geometry.userData.shared=true;});
  troopCache[cacheKey]=built;
  return troopMesh(kind);
}
/* merge each articulated part internally: same look/animation, far fewer draw calls */
function mergeCharacter(g){
  var u=g.userData;
  [u.legL,u.legR,u.armL,u.armR,u.headG,u.hairBack,u.cape,u.wingL,u.wingR,u.tail]
    .forEach(function(part){if(part)mergeStatic(part,[],{strength:0.55});});
  if(u.rig)mergeStatic(u.rig,[u.legL,u.legR,u.armL,u.armR,u.headG,u.hairBack,u.cape,
    u.wingL,u.wingR,u.tail],{strength:0.55});
  shadeRemaining(g,{strength:0.55});
  /* merged part meshes never move locally (their pivot groups do), so
     freeze their matrices; the blob shadow is repositioned on deploy */
  g.traverse(function(o){
    if(o.isMesh&&o.name!=="blobShadow"){o.updateMatrix();o.matrixAutoUpdate=false;}
    /* perf: characters use blob shadows; real shadow casting by ~20
       articulated figures was most of the shadow-map cost in raids */
    if(o.isMesh)o.castShadow=false;
  });
}
function troopMeshFresh(kind){
  if(kind==="dragon")return dragonMesh();
  if(kind==="babyDragon")return dragonMesh({main:0xffa8c8,deep:0xe56aa8,light:0xffe3f0,cream:0xfff6fa},0.52);
  if(kind==="stormDragon")return dragonMesh({main:0x5c8aff,deep:0x2a3a9e,light:0xbdf3ff,cream:0xeaf6ff},0.88);
  if(kind==="dragonRider")return dragonRiderMesh();
  if(kind==="balloon")return balloonMesh();
  if(kind==="frostMite")return frostMiteMesh();
  if(kind==="bat")return batMesh();
  if(kind==="totemStone")return totemStoneMesh();
  if(kind==="rootRider")return rootRiderMesh();
  if(TROOPS[kind]&&TROOPS[kind].super){
    var sg=troopMeshFresh(TROOPS[kind].base);
    sg.scale.multiplyScalar(1.17);
    var sring=ctorus(sg,0.78,0.055,0,0.1,0,0xffd21c,Math.PI*2,0.35,0xe08a00);
    sring.rotation.x=Math.PI/2;
    var sgem=crystal(sg,0.16,0,2.35,0,0xffd21c);sgem.userData.noTex=true;
    var sglow=glowSprite(0xffe97a,1.7,0.5);sglow.position.set(0,1.15,0);sg.add(sglow);
    return sg;
  }
  if(TROOPS[kind]&&TROOPS[kind].event){
    var evBase={snowGolem:"golem",pumpkinImp:"bomber",birthdayKnight:"knight",
      royalGhost:"archer",partyWizard:"wizard",iceArcher:"archer"}[kind];
    var evg=troopMeshFresh(evBase);
    if(kind==="snowGolem")evg.scale.multiplyScalar(1.12);
    if(kind==="royalGhost")evg.scale.multiplyScalar(1.05);
    applyEventTroopArt(evg,kind);
    return evg;
  }
  if(DARK_TROOP_MESH[kind])return DARK_TROOP_MESH[kind]();
  if(NEW_TROOP_MESH[kind])return NEW_TROOP_MESH[kind]();
  if(kind==="hero")return applyHeroSkin(heroMesh(),"hero");
  if(kind==="warden")return applyHeroSkin(wardenMesh(),"warden");
  if(kind==="king")return applyHeroSkin(kingMesh(),"king");
  if(kind==="prince")return applyHeroSkin(princeMesh(),"prince");
  if(kind==="champion")return applyHeroSkin(championMesh(),"champion");
  if(kind==="duke")return applyHeroSkin(dukeMesh(),"duke");
  if(isPetKind(kind))return petMesh(kind);
  if(kind==="ram")return ramMesh();
  if(isSiegeKind(kind))return siegeMesh(kind);
  if(kind==="knight")return knightMesh();
  if(kind==="archer")return archerMesh();
  if(kind==="healer")return healerMesh();
  if(kind==="bomber")return bomberMesh();
  if(kind==="rider")return riderMesh();
  return golemMesh();
}
function addTroopWings(g,rig,main,inner,size){
  function wing(side){
    var w=new THREE.Group();w.position.set(side*0.3,1.12,-0.24);rig.add(w);
    var pts=[[0,0.08],[0.62*size,0.48*size],[1.08*size,0.42*size],[0.78*size,0.05],
             [1.0*size,-0.18*size],[0.52*size,-0.2*size],[0.62*size,-0.48*size],[0,-0.28]]
      .map(function(pt){return [pt[0]*side,pt[1]];});
    extr(w,pts,0.045,main,0,0,-0.03,0.02,0.68);
    var innerWing=extr(w,pts,0.035,inner,0,0.02,0.025,0.015,0.68);
    innerWing.scale.set(0.76,0.74,1);
    tubeBetween(w,0,0.08,0.04,side*0.62*size,0.48*size,0.04,0.035,0xffc21c,0.4);
    tubeBetween(w,side*0.62*size,0.48*size,0.04,side*1.08*size,0.42*size,0.04,0.028,0xffc21c,0.4);
    sakuraFlower(w,side*0.72*size,0.2*size,0.08,0.72);
    return w;
  }
  var wingL=wing(-1),wingR=wing(1);
  wingL.name="wingL";wingR.name="wingR";
  g.userData.wingL=wingL;g.userData.wingR=wingR;
  return g;
}

/* ---- Phase 7 hero models (original Aoi designs) ---- */
function kingMesh(){
  var g=personMesh({skin:0xffd9b3,hair:0x6b4a2f,hairLight:0x8a5a33,eye:0x5b3a20,
    browStyle:"determined",mouth:"grin",top:0x8a5a33,sleeve:0xc8d2e4,collar:0xffc21c,
    pants:0x4a3220,belt:0xffc21c,cuff:0xffc21c,forearm:0xc8d2e4,
    boot:0x4a3220,bootCuff:0xffc21c,hairStyle:"none",scale:0.88});
  var u=g.userData,rig=u.rig;
  /* golden crown with crystal points */
  ccyl(u.headG,0.44,0.47,0.2,0,0.42,-0.02,0xffc21c,18,0.3);
  [-0.3,-0.15,0,0.15,0.3].forEach(function(px,i){
    var spike=ccone(u.headG,0.075,i===2?0.34:0.24,px,0.66-Math.abs(px)*0.3,0.18-Math.abs(px)*0.55,0xffd21c,8,0.3);
    spike.rotation.x=-0.15;
  });
  var crownGem=crystal(u.headG,0.11,0,0.44,0.42,0xff8a3c);crownGem.userData.noTex=true;
  /* big beard */
  ball(u.headG,0.3,0,-0.34,0.22,0x6b4a2f,1.05,1.25,0.75,0.9);
  ball(u.headG,0.2,0,-0.52,0.18,0x8a5a33,0.9,1.1,0.7,0.9);
  addChestPlate(rig,0xc8d2e4,0xffc21c,0xff8a3c);
  addPauldron(rig,-1,0xffc21c,0x8a5a33);addPauldron(rig,1,0xffc21c,0x8a5a33);
  u.cape=addCape(rig,0xc22e4d,0xffc21c,1.1,1.05);
  var shield=makeShield(0xff8a3c,0xffc21c,0xffd21c,0xc22e4d);
  shield.position.set(-0.18,-0.44,0.22);shield.rotation.y=0.3;shield.scale.setScalar(1.2);
  u.armL.add(shield);
  var sword=makeSword(0xffe9c8,0xffc21c,0xff8a3c,1.55,0.17,0xffb35c);
  sword.position.set(0.1,-0.62,0.06);sword.rotation.z=-0.3;sword.rotation.x=0.12;
  var sGlow=glowSprite(0xffb35c,1.7,0.5);sGlow.position.set(0,0.95,0);sword.add(sGlow);
  u.armR.add(sword);
  return g;
}
function princeMesh(){
  var g=personMesh({skin:0xe8d8ff,hair:0x2a1040,hairLight:0x7b2e8f,eye:0xff4fa3,
    browStyle:"determined",mouth:"grin",top:0x3c1e7e,sleeve:0x7b2e8f,collar:0xb07fe8,
    pants:0x2a1040,belt:0xb07fe8,cuff:0xffd21c,boot:0x2a1040,bootCuff:0xb07fe8,
    hairStyle:"none",scale:0.64});
  var u=g.userData,rig=u.rig;
  /* curved imp horns + crown */
  [-1,1].forEach(function(side){
    var horn=ccone(u.headG,0.1,0.5,side*0.36,0.42,-0.02,0x2a1040,8,0.5);
    horn.rotation.z=-side*0.55;
    var ear=ccone(u.headG,0.09,0.4,side*0.47,0.05,-0.02,0xe8d8ff,8,0.65);
    ear.rotation.z=-side*1.3;
  });
  ccyl(u.headG,0.34,0.37,0.14,0,0.4,0,0xffc21c,16,0.3);
  var crownGem=crystal(u.headG,0.1,0,0.42,0.34,0xb07fe8);crownGem.userData.noTex=true;
  addChestPlate(rig,0x3c1e7e,0xb07fe8,0xff4fa3);
  addTroopWings(g,rig,0x3c1e7e,0xb07fe8,1.05);
  u.cape=addCape(rig,0x2a1040,0xb07fe8,0.8,0.7);
  /* dark orb staff */
  var staff=new THREE.Group();staff.position.set(0.08,-0.62,0.14);staff.rotation.z=-0.14;u.armR.add(staff);
  ccyl(staff,0.035,0.045,1.5,0,0.25,0,0x2a1040,9,0.6);
  var orb=ball(staff,0.21,0,1.18,0,0x7b2e8f,1,1.1,1,0.25);
  orb.material=mat(0x7b2e8f,0.2,0,0x5b32b8);
  var orbGlow=glowSprite(0xb07fe8,1.5,0.6);orbGlow.position.set(0,1.18,0);staff.add(orbGlow);
  var ring=ctorus(staff,0.3,0.035,0,1.18,0,0xffd21c,Math.PI*2,0.32);ring.rotation.x=0.5;
  return g;
}
function championMesh(){
  var g=personMesh({skin:0xffe3c8,hair:0xff5f9e,hairLight:0xffc2da,eye:0x2a5ad8,
    browStyle:"determined",mouth:"grin",top:0xff8fb8,sleeve:0xffffff,collar:0xffc21c,
    skirt:0xffffff,skirt2:0xff5f9e,hem:0xffc21c,belt:0xffc21c,cuff:0xffc21c,
    legColor:0xffe3c8,boot:0xff5f9e,bootCuff:0xffc21c,hairStyle:"ponytail",scale:0.76});
  var u=g.userData,rig=u.rig;
  /* golden circlet + sakura */
  var band=ctorus(u.headG,0.4,0.04,0,0.32,0.02,0xffc21c,Math.PI*1.15,0.3);
  band.rotation.x=Math.PI/2-0.35;band.rotation.z=Math.PI*0.92;
  sakuraFlower(u.headG,0.36,0.3,0.26,1.0,0xffc2da,0xffd21c);
  addChestPlate(rig,0xffffff,0xffc21c,0xff5f9e);
  addPauldron(rig,-1,0xffc21c,0xff5f9e);addPauldron(rig,1,0xffc21c,0xff5f9e);
  u.cape=addCape(rig,0xff5f9e,0xffc21c,0.95,0.8);
  /* round seeking shield */
  var shield=new THREE.Group();shield.position.set(-0.2,-0.5,0.24);shield.rotation.y=0.35;u.armL.add(shield);
  var disc=ccyl(shield,0.42,0.42,0.09,0,0,0,0xff8fb8,22,0.35);disc.rotation.x=Math.PI/2;
  var rim=ctorus(shield,0.42,0.05,0,0,0.05,0xffc21c,Math.PI*2,0.3);
  var sGem=crystal(shield,0.14,0,0,0.1,0xffd21c);sGem.userData.noTex=true;
  /* long crystal spear */
  var spear=new THREE.Group();spear.position.set(0.09,-0.62,0.1);spear.rotation.x=0.5;u.armR.add(spear);
  ccyl(spear,0.035,0.04,2.0,0,0.45,0,0x8a5a33,9,0.65);
  var tip=ccone(spear,0.11,0.5,0,1.68,0,0xffc2da,10,0.25);
  var tipGlow=glowSprite(0xff8fd0,1.2,0.5);tipGlow.position.set(0,1.68,0);spear.add(tipGlow);
  return g;
}
function dukeMesh(){
  var g=dragonMesh({main:0x5c8aff,deep:0x2a3a9e,light:0xbdf3ff,cream:0xeaf6ff},1.02);
  var u=g.userData;
  /* royal crown crystals on the head + gold collar */
  if(u.headG){
    [-0.22,0,0.22].forEach(function(px,i){
      var c=crystal(u.headG,i===1?0.2:0.14,px,0.52-Math.abs(px)*0.3,-0.05,0xffd21c);
      c.userData.noTex=true;
    });
    var band=ctorus(u.headG,0.4,0.05,0,0.34,0,0xffc21c,Math.PI*2,0.3);
    band.rotation.x=Math.PI/2-0.3;
  }
  if(u.rig){
    var collar=ctorus(u.rig,0.55,0.07,0,0.28,0.55,0xffc21c,Math.PI*2,0.3);
    collar.rotation.x=0.5;
    var gem=crystal(u.rig,0.16,0,0.02,1.02,0x5c8aff);gem.userData.noTex=true;
    var glow=glowSprite(0x7cc6f5,2.0,0.5);glow.position.set(0,0.3,0.4);u.rig.add(glow);
  }
  return g;
}
/* ---- Phase 7 pet models: one small animal builder, distinct silhouettes ---- */
function petMesh(kind){
  if(kind==="sneezyDragon")
    return dragonMesh({main:0xffa8c8,deep:0xe56aa8,light:0xffe3f0,cream:0xfff6fa},0.42);
  var conf={
    crystalPup:{body:0x7cc6f5,belly:0xeaf6ff,accent:0x2a7ad8,ears:"flop",tail:"wag"},
    stormOwl:{body:0x5c8aff,belly:0xeaf6ff,accent:0xffd21c,ears:"tuft",wings:true,beak:true,bigEyes:true},
    mightyBoar:{body:0xc98a5c,belly:0xe8c8a8,accent:0x8a5a33,ears:"point",snout:true,tusks:true,tail:"curl"},
    sakuraUnicorn:{body:0xffffff,belly:0xffe3f0,accent:0xff8fb8,ears:"point",horn:true,mane:true,tail:"flow"},
    frostFox:{body:0xbdf3ff,belly:0xffffff,accent:0x19a7c8,ears:"point",tail:"bushy"},
    tunnelMole:{body:0x8a5a33,belly:0xd9b88a,accent:0xffc2da,ears:"round",claws:true,snout:true},
    poisonLizard:{body:0x2ee6a8,belly:0xd9fff2,accent:0x0da271,ears:"frill",tail:"long"},
    phoenixPet:{body:0xff8a3c,belly:0xffe3b3,accent:0xf0442e,ears:"crest",wings:true,beak:true,tail:"flow"},
    spiritFox:{body:0xd9c6ff,belly:0xffffff,accent:0x9b5de5,ears:"point",tail:"bushy",ghost:true},
    angryJelly:{body:0xff6b1a,belly:0xffb35c,accent:0xc22e4d,ears:"none",jelly:true},
    greedyRaven:{body:0x33334d,belly:0x5c4a86,accent:0xffd21c,ears:"tuft",wings:true,beak:true,tail:"long"}
  }[kind]||{body:0xff8fb8,belly:0xffffff,accent:0xff5f9e,ears:"point",tail:"wag"};
  var g=new THREE.Group();
  var rig=new THREE.Group();rig.name="rig";g.add(rig);
  var bodyC=conf.body,bellyC=conf.belly,accC=conf.accent;
  if(conf.jelly){
    var dome=ball(rig,0.52,0,0.62,0,bodyC,1,1.05,1,0.35);
    dome.material=mat(bodyC,0.3,0,0x8a2a1a);
    ball(rig,0.4,0,0.42,0.14,bellyC,1,0.9,0.85,0.4);
    for(var ji=0;ji<6;ji++){
      var ja=ji/6*Math.PI*2;
      var tent=ccyl(rig,0.055,0.035,0.55,Math.cos(ja)*0.36,0.16,Math.sin(ja)*0.36,accC,7,0.5);
      tent.rotation.z=Math.cos(ja)*0.35;tent.rotation.x=-Math.sin(ja)*0.35;
    }
    [-1,1].forEach(function(side){
      ball(rig,0.09,side*0.18,0.78,0.46,0x241243,1,1.2,0.55,0.35);
      var brow=cbox(rig,0.2,0.05,0.05,side*0.18,0.94,0.48,0x241243,0.6);
      brow.rotation.z=side*0.55;
    });
    var glowJ=glowSprite(0xff8a3c,1.4,0.45);glowJ.position.set(0,0.7,0);rig.add(glowJ);
    blobShadow(g,0.5);
    g.userData={rig:rig,legL:null,legR:null,armL:null,armR:null,headG:null,hairBack:null,cape:null};
    g.scale.setScalar(0.85);
    return g;
  }
  /* body + belly */
  var body=caps(rig,0.34,0.42,0,0.52,0,bodyC,0.7);body.rotation.x=Math.PI/2;
  ball(rig,0.3,0,0.42,0.18,bellyC,0.9,0.85,1,0.75);
  /* legs */
  function leg(x,z){
    var pivot=new THREE.Group();pivot.position.set(x,0.42,z);rig.add(pivot);
    ccyl(pivot,0.09,0.11,0.42,0,-0.2,0,bodyC,8,0.75);
    ball(pivot,0.11,0,-0.4,0.06,accC,1,0.7,1.25,0.7);
    if(conf.claws)[-0.07,0,0.07].forEach(function(off){
      var claw=ccone(pivot,0.035,0.2,off,-0.42,0.22,0xffffff,6,0.5);
      claw.rotation.x=Math.PI/2.3;
    });
    return pivot;
  }
  var legFL=leg(-0.22,0.3),legFR=leg(0.22,0.3),legBL=leg(-0.22,-0.32),legBR=leg(0.22,-0.32);
  legFL.name="legL";legFR.name="legR";
  /* head */
  var headG=new THREE.Group();headG.position.set(0,0.82,0.52);headG.name="headG";rig.add(headG);
  ball(headG,0.34,0,0,0,bodyC,1,0.94,0.96,0.7);
  ball(headG,0.24,0,-0.1,0.2,bellyC,0.95,0.8,0.85,0.75);
  if(conf.snout){
    var snout=ccyl(headG,0.16,0.19,0.24,0,-0.06,0.34,bellyC,12,0.7);
    snout.rotation.x=Math.PI/2;
    ball(headG,0.07,0,-0.02,0.47,accC,1,0.8,0.6,0.5);
  }else if(conf.beak){
    var beak=ccone(headG,0.13,0.36,0,-0.05,0.4,0xffc21c,10,0.5);
    beak.rotation.x=Math.PI/2;
  }else{
    ball(headG,0.075,0,-0.04,0.36,0x241243,1,0.8,0.65,0.45);
  }
  if(conf.tusks)[-1,1].forEach(function(side){
    var tusk=ccone(headG,0.05,0.3,side*0.2,-0.08,0.36,0xffffff,7,0.5);
    tusk.rotation.x=-0.5;tusk.rotation.z=-side*0.35;
  });
  [-1,1].forEach(function(side){
    var eyeR=conf.bigEyes?0.11:0.065;
    ball(headG,eyeR,side*0.15,0.1,0.29,0x241243,1,1.15,0.55,0.35);
    ball(headG,eyeR*0.38,side*0.15-0.025,0.15,0.36,0xffffff,1,1,0.5,0.3);
    ball(headG,0.07,side*0.25,-0.12,0.24,0xffa8b8,1,0.7,0.5,0.7);
    if(conf.ears==="point"){
      var ear=ccone(headG,0.11,0.34,side*0.22,0.36,-0.02,bodyC,8,0.7);
      ear.rotation.z=-side*0.25;
      var inner=ccone(headG,0.06,0.2,side*0.22,0.34,0.04,0xffc2da,8,0.7);
      inner.rotation.z=-side*0.25;
    }else if(conf.ears==="flop"){
      var flop=ball(headG,0.13,side*0.33,0.12,0,accC,0.65,1.5,0.9,0.75);
      flop.rotation.z=side*0.35;
    }else if(conf.ears==="round"){
      ball(headG,0.11,side*0.27,0.27,-0.02,bodyC,1,1,0.6,0.75);
      ball(headG,0.06,side*0.27,0.27,0.05,0xffc2da,1,1,0.5,0.7);
    }else if(conf.ears==="tuft"){
      var tuft=ccone(headG,0.08,0.3,side*0.2,0.38,-0.02,accC,7,0.7);
      tuft.rotation.z=-side*0.4;
    }else if(conf.ears==="frill"){
      var frill=ball(headG,0.2,side*0.34,0.05,-0.08,accC,0.35,1,1,0.6);
    }
  });
  if(conf.ears==="crest")[-0.14,0,0.14].forEach(function(px,i){
    var crest=ccone(headG,0.07,i===1?0.42:0.3,px,0.42,-0.06,i===1?0xffd21c:0xf0442e,7,0.5);
    crest.rotation.x=-0.35;
  });
  if(conf.horn){
    var horn=ccone(headG,0.07,0.55,0,0.48,0.18,0xffd21c,9,0.3);
    horn.rotation.x=-0.35;
    sakuraFlower(headG,-0.3,0.28,0.22,0.85,0xffc2da,0xffd21c);
  }
  if(conf.mane){
    for(var mi=0;mi<5;mi++)
      ball(rig,0.16,0,0.95-mi*0.16,0.34-mi*0.13,mi%2?0xffc2da:0xff8fb8,0.8,1,0.8,0.8);
  }
  /* collar gem for every pet */
  var collar=ctorus(rig,0.3,0.045,0,0.68,0.42,0xffc21c,Math.PI*2,0.35);
  collar.rotation.x=0.9;
  var gem=crystal(rig,0.09,0,0.48,0.62,accC);gem.userData.noTex=true;
  /* tail */
  var tail=new THREE.Group();tail.position.set(0,0.62,-0.5);tail.name="tail";rig.add(tail);
  if(conf.tail==="bushy"){
    ball(tail,0.2,0,0.12,-0.28,bodyC,0.9,1,1.7,0.8);
    ball(tail,0.14,0,0.2,-0.58,0xffffff,0.85,0.9,1.2,0.8);
  }else if(conf.tail==="long"){
    var lt=ccyl(tail,0.05,0.11,0.85,0,0.05,-0.4,bodyC,8,0.7);lt.rotation.x=Math.PI/2.4;
    ball(tail,0.09,0,0.22,-0.8,accC,1,0.8,1.3,0.7);
  }else if(conf.tail==="flow"){
    for(var ti=0;ti<4;ti++)
      ball(tail,0.15-ti*0.02,0,0.1-ti*0.14,-0.16-ti*0.14,ti%2?0xffc2da:accC,0.75,1,1,0.8);
  }else if(conf.tail==="curl"){
    var curl=ctorus(tail,0.14,0.04,0,0.16,-0.16,accC,Math.PI*1.6,0.6);
    curl.rotation.y=Math.PI/2;
  }else{
    var wag=ccyl(tail,0.045,0.07,0.5,0,0.18,-0.18,bodyC,8,0.7);wag.rotation.x=-0.8;
    ball(tail,0.08,0,0.4,-0.34,bellyC,1,1,1,0.75);
  }
  /* wings */
  var wingL=null,wingR=null;
  if(conf.wings){
    function petWing(side){
      var w=new THREE.Group();w.position.set(side*0.3,0.78,-0.05);rig.add(w);
      var pts=[[0,0.05],[0.55,0.42],[0.95,0.34],[0.66,0.02],[0.85,-0.18],[0.4,-0.16],[0,-0.22]]
        .map(function(pt){return [pt[0]*side,pt[1]];});
      extr(w,pts,0.04,bodyC,0,0,-0.02,0.015,0.65);
      var innerW=extr(w,pts,0.03,bellyC,0,0.02,0.02,0.01,0.65);
      innerW.scale.set(0.74,0.72,1);
      return w;
    }
    wingL=petWing(-1);wingR=petWing(1);
    wingL.name="wingL";wingR.name="wingR";
  }
  if(conf.ghost){
    var glow=glowSprite(0xd9c6ff,1.6,0.5);glow.position.set(0,0.65,0);rig.add(glow);
  }
  if(kind==="greedyRaven"){
    var coin=ccyl(rig,0.11,0.11,0.035,0.3,0.32,0.5,0xffd21c,14,0.3);
    coin.rotation.x=Math.PI/2.4;
  }
  blobShadow(g,0.46);
  g.userData={rig:rig,legL:legFL,legR:legFR,armL:legBL,armR:legBR,headG:headG,
    hairBack:null,cape:null,wingL:wingL,wingR:wingR,tail:tail};
  g.scale.setScalar(0.82);
  return g;
}
function wardenMesh(){
  var g=personMesh({skin:0xffe3c8,hair:0x2fa67e,hairLight:0x9fe8c8,eye:0x0da271,
    mouth:"open",top:0xeafff2,sleeve:0x9fe8c8,collar:0xffc21c,skirt:0x2fa67e,
    skirt2:0x5cf0b8,hem:0xffd21c,belt:0xffc21c,apron:0xffffff,cuff:0xffc21c,
    legColor:0xffe3c8,boot:0x07714e,bootCuff:0xffffff,hairStyle:"bun",scale:0.72});
  var u=g.userData,rig=u.rig;
  sakuraFlower(u.headG,-0.34,0.4,0.26,1.15,0xffc2da,0xffd21c);
  sakuraFlower(u.headG,0.36,0.3,0.24,0.9,0xffffff,0x2ee6a8);
  var halo=ctorus(u.headG,0.38,0.04,0,0.62,-0.02,0x2ee6a8,Math.PI*2,0.3);
  halo.rotation.x=Math.PI/2.25;
  ball(rig,0.12,0,1.14,0.28,0x2ee6a8,1,1,0.65,0.3);
  /* tall sakura staff with a glowing crystal */
  var staff=ccyl(rig,0.035,0.045,1.9,0.52,1.05,0.18,0x6b4a2f,7);
  staff.rotation.z=-0.1;
  var orb=ball(rig,0.17,0.62,2.08,0.18,0x2ee6a8,1,1.25,1,0.25);
  orb.material=mat(0x2ee6a8,0.2,0,0x0da271);
  sakuraFlower(rig,0.62,1.82,0.3,0.95,0xffc2da,0xffd21c);
  addCape(rig,0x0da271,0xffd21c,1.15,0.62);
  blobShadow(g,0.42);
  return g;
}
function ramMesh(){
  var g=new THREE.Group();
  var rig=new THREE.Group();rig.name="rig";g.add(rig);g.userData.rig=rig;
  /* wheeled crystal siege ram: armored cabin, crystal ram head, banners */
  cbox(rig,1.5,0.24,2.3,0,0.62,0,0x6b4a2f,0.8);
  cbox(rig,1.34,0.95,1.9,0,1.22,-0.08,0x8a5a33,0.8);
  cbox(rig,1.46,0.18,2.02,0,1.78,-0.08,0x7b4fd0,0.7);
  cbox(rig,1.2,0.5,0.14,0,1.32,0.9,0x4a3a6b,0.7);
  var head=ball(rig,0.42,0,1.05,1.28,0x19d3c5,1,0.9,1.35,0.3);
  head.material=mat(0x19d3c5,0.25,0.2,0x0a8f9e);
  var hornL=ccone(rig,0.16,0.75,-0.42,1.35,1.15,0xffd21c,8,0.35);hornL.rotation.z=0.9;hornL.rotation.x=0.5;
  var hornR=ccone(rig,0.16,0.75,0.42,1.35,1.15,0xffd21c,8,0.35);hornR.rotation.z=-0.9;hornR.rotation.x=0.5;
  ball(rig,0.09,-0.18,1.22,1.62,0x241243,1,1,0.6,0.4);
  ball(rig,0.09,0.18,1.22,1.62,0x241243,1,1,0.6,0.4);
  [[-0.82,0.78],[0.82,0.78],[-0.82,-0.85],[0.82,-0.85]].forEach(function(wp){
    var wheel=ccyl(rig,0.42,0.42,0.2,wp[0],0.42,wp[1],0x4a3220,14,0.85);
    wheel.rotation.z=Math.PI/2;
    var hub=ccyl(rig,0.16,0.16,0.24,wp[0],0.42,wp[1],0xffc21c,10,0.4);
    hub.rotation.z=Math.PI/2;
  });
  var cry=ball(rig,0.3,0,2.25,-0.25,0xff4fa3,1,1.5,1,0.25);
  cry.material=mat(0xff4fa3,0.2,0,0xc2187a);
  sakuraFlower(rig,-0.68,1.95,0.55,0.9,0xffc2da,0xffd21c);
  sakuraFlower(rig,0.68,1.95,0.55,0.9,0xffc2da,0xffd21c);
  cbox(rig,0.08,1.1,0.08,-0.62,2.2,-0.85,0x6b4a2f,0.8);
  cbox(rig,0.5,0.62,0.05,-0.36,2.5,-0.85,0xff8a3c,0.7);
  blobShadow(g,0.85);
  g.scale.setScalar(0.92);
  return g;
}

