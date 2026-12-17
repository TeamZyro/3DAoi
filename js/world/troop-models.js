/* Aoi Kingdom — Troop 3D models (elixir + dark)
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- Phase 4 troop models (original Aoi designs, shared rigs) ---------- */
function balloonMesh(){
  var g=new THREE.Group();var shadow=blobShadow(g,1.05);shadow.position.y=-2.7;
  var rig=new THREE.Group();rig.name="rig";g.add(rig);
  /* striped festival balloon */
  ball(rig,1.02,0,1.55,0,0xf0442e,1,1.08,1,0.62);
  ball(rig,1.03,0,1.55,0,0xffd21c,0.55,1.09,1.01,0.62);
  ball(rig,1.03,0,1.55,0,0xff8fb8,0.24,1.1,1.02,0.62);
  var band=ctorus(rig,0.98,0.07,0,1.05,0,0x7b2e8f,Math.PI*2,0.6);band.rotation.x=Math.PI/2;
  sakuraFlower(rig,0,1.75,0.98,1.5,0xffffff,0xffd21c);
  var cap=ccone(rig,0.3,0.5,0,2.78,0,0xffd21c,10,0.45);
  var gem=crystal(rig,0.14,0,3.12,0,0xff4fa3);gem.userData.noTex=true;
  /* ropes + basket + pilot + bomb */
  [[-0.62,-0.5],[0.62,-0.5],[-0.62,0.5],[0.62,0.5]].forEach(function(rp){
    tubeBetween(rig,rp[0],0.95,rp[1],rp[0]*0.62,0.28,rp[1]*0.62,0.028,0x6b4a2f,0.8);});
  ccyl(rig,0.52,0.4,0.55,0,0.02,0,0x8a5a33,12,0.85);
  var rim=ctorus(rig,0.52,0.06,0,0.3,0,0x6b4a2f,Math.PI*2,0.8);rim.rotation.x=Math.PI/2;
  ball(rig,0.3,0,0.52,0,0xffd9b3,1,0.95,1,0.6);
  ball(rig,0.32,0,0.66,-0.05,0xf0442e,1,0.62,1,0.65);
  ballB(rig,0.05,-0.11,0.52,0.27,0x241243,1,1.2,0.5);
  ballB(rig,0.05,0.11,0.52,0.27,0x241243,1,1.2,0.5);
  var flame=ccone(rig,0.16,0.42,0,0.62,-0.42,0xff8a3c,8,0.45,0xff8a3c);flame.rotation.x=0.5;
  ball(rig,0.34,0,-0.62,0,0x33334d,1,1.05,1,0.55);
  ccyl(rig,0.1,0.13,0.18,0,-0.24,0,0x8a5a33,9,0.7);
  ball(rig,0.1,-0.14,-0.5,0.28,0xff8fb8,1,1,0.5,0.6);
  g.userData={rig:rig,legL:null,legR:null,armL:null,armR:null,headG:null,hairBack:null,cape:null,wingL:null,wingR:null,tail:null};
  g.scale.setScalar(0.78);
  return g;
}
function frostMiteMesh(){
  var g=new THREE.Group();blobShadow(g,0.34);
  var rig=new THREE.Group();rig.name="rig";g.add(rig);
  ball(rig,0.34,0,0.42,0,0xbdf3ff,1,0.92,1,0.5);
  ball(rig,0.26,0,0.34,0.16,0xeaffff,1,0.85,0.8,0.55);
  [[-0.16,0.78],[0,0.88],[0.16,0.78]].forEach(function(sp){
    var c=crystal(rig,0.11,sp[0],sp[1],-0.05,0x7ce8ff);c.userData.noTex=true;});
  ballB(rig,0.06,-0.12,0.48,0.3,0x0e4a8f,1,1.25,0.5);
  ballB(rig,0.06,0.12,0.48,0.3,0x0e4a8f,1,1.25,0.5);
  [-1,1].forEach(function(side){
    var fang=ccone(rig,0.04,0.14,side*0.09,0.28,0.32,0xffffff,6,0.5);fang.rotation.x=Math.PI;
    var leg=caps(rig,0.07,0.16,side*0.2,0.14,0.05,0x7ce8ff,0.6);leg.rotation.z=side*0.5;
    var arm=caps(rig,0.06,0.14,side*0.36,0.42,0.08,0x7ce8ff,0.6);arm.rotation.z=side*0.9;
  });
  g.userData={rig:rig,legL:null,legR:null,armL:null,armR:null,headG:null,hairBack:null,cape:null,wingL:null,wingR:null,tail:null};
  return g;
}
function batMesh(){
  var g=new THREE.Group();var shadow=blobShadow(g,0.4);shadow.position.y=-3.2;
  var rig=new THREE.Group();rig.name="rig";g.add(rig);
  ball(rig,0.34,0,0.55,0,0x5b32b8,1,0.95,1.05,0.55);
  ball(rig,0.24,0,0.44,0.18,0x9b5de5,1,0.85,0.8,0.6);
  [-1,1].forEach(function(side){
    var ear=ccone(rig,0.11,0.34,side*0.17,0.95,0,0x5b32b8,7,0.55);
    ear.rotation.z=-side*0.25;
    ballB(rig,0.065,side*0.13,0.62,0.3,0xffd21c,1,1.2,0.5);
    var fang=ccone(rig,0.035,0.15,side*0.09,0.4,0.33,0xffffff,6,0.45);
    fang.rotation.x=Math.PI;
  });
  var gem=crystal(rig,0.11,0,0.82,0.22,0xff4fa3);gem.userData.noTex=true;
  function wing(side){
    var w=new THREE.Group();w.position.set(side*0.26,0.72,-0.05);rig.add(w);
    var pts=[[0,0.1],[0.55,0.42],[1.05,0.3],[0.8,-0.02],[1.0,-0.3],[0.5,-0.18],[0.55,-0.5],[0,-0.3]]
      .map(function(pt){return [pt[0]*side,pt[1]];});
    extr(w,pts,0.04,0x7b4fd0,0,0,-0.02,0.015,0.65);
    extr(w,pts,0.03,0xb07fe8,0,0.01,0.02,0.01,0.65).scale.set(0.74,0.72,1);
    return w;
  }
  var wingL=wing(-1),wingR=wing(1);wingL.name="wingL";wingR.name="wingR";
  g.userData={rig:rig,legL:null,legR:null,armL:null,armR:null,headG:null,hairBack:null,cape:null,wingL:wingL,wingR:wingR,tail:null};
  g.scale.setScalar(0.9);
  return g;
}
function totemStoneMesh(){
  var g=new THREE.Group();blobShadow(g,0.85);
  var rig=new THREE.Group();rig.name="rig";g.add(rig);
  cbox(rig,1.15,0.4,1.15,0,0.2,0,0x6e5a92,0.85);
  cbox(rig,0.92,1.5,0.92,0,1.12,0,0x8a76b8,0.8);
  cbox(rig,1.02,0.34,1.02,0,1.98,0,0xffb35c,0.65);
  ballB(rig,0.13,-0.22,1.45,0.47,0xffd21c,1,1.25,0.45);
  ballB(rig,0.13,0.22,1.45,0.47,0xffd21c,1,1.25,0.45);
  cbox(rig,0.44,0.12,0.08,0,1.08,0.48,0x4a3220,0.7);
  [-1,1].forEach(function(side){
    var horn=ccone(rig,0.15,0.72,side*0.62,2.05,0,0xffd21c,8,0.4);
    horn.rotation.z=-side*0.85;
    var arm=caps(rig,0.16,0.62,side*0.68,1.15,0,0x8a76b8,0.8);
    arm.rotation.z=side*0.35;
    sakuraFlower(rig,side*0.52,0.55,0.42,0.85,0xffc2da,0xffd21c);
  });
  var gem=crystal(rig,0.3,0,2.55,0,0xff4fa3);gem.userData.noTex=true;
  var glow=glowSprite(0xffb35c,2.2,0.4);glow.position.set(0,1.5,0);rig.add(glow);
  g.userData={rig:rig,legL:null,legR:null,armL:null,armR:null,headG:null,hairBack:null,cape:null,wingL:null,wingR:null,tail:null};
  return g;
}
function dragonRiderMesh(){
  var g=dragonMesh({main:0x2fa67e,deep:0x07714e,light:0x9fe8c8,cream:0xeafff2},0.92);
  var rig=g.userData.rig;
  var rider=personMesh({skin:0xffd9b3,hair:0x2a1a3a,hairLight:0x5c4a86,eye:0x0da271,
    browStyle:"determined",mouth:"grin",top:0x07714e,sleeve:0x2fa67e,collar:0xffd21c,
    pants:0x2a3a2a,belt:0xffc21c,cuff:0xffd21c,boot:0x4a3220,bootCuff:0x9fe8c8,
    hairStyle:"ponytail",scarf:0xffd21c,scale:0.52});
  rider.position.set(0,0.52,-0.05);rider.rotation.x=0.18;
  rig.add(rider);
  var spear=new THREE.Group();spear.position.set(0.55,1.15,0.35);spear.rotation.x=1.15;rig.add(spear);
  ccyl(spear,0.035,0.035,1.9,0,0,0,0x6b4a2f,8,0.7);
  var tip=ccone(spear,0.09,0.42,0,1.12,0,0x19f0e0,8,0.3,0x19d3c5);
  var saddle=cbox(rig,0.72,0.16,0.85,0,0.52,-0.05,0x8a5a33,0.8);
  return g;
}
function rootRiderMesh(){
  var g=new THREE.Group();blobShadow(g,0.95);
  var rig=new THREE.Group();rig.name="rig";g.add(rig);
  /* root beast */
  var body=caps(rig,0.52,0.72,0,0.95,0,0x6b4a2f,0.9);body.rotation.x=Math.PI/2;
  ball(rig,0.46,0,1.02,0.62,0x7a5a38,0.95,0.9,0.95,0.9);
  ball(rig,0.34,0,0.92,1.05,0x8a6a44,1,0.8,1,0.9);
  ballB(rig,0.07,-0.2,1.18,0.95,0x2ee6a8,1,1.2,0.5);
  ballB(rig,0.07,0.2,1.18,0.95,0x2ee6a8,1,1.2,0.5);
  [-1,1].forEach(function(side){
    tubeBetween(rig,side*0.3,1.35,0.72,side*0.62,1.95,0.45,0.07,0x5b3a20,0.9);
    tubeBetween(rig,side*0.5,1.72,0.56,side*0.86,1.9,0.62,0.045,0x5b3a20,0.9);
    tubeBetween(rig,side*0.55,1.82,0.52,side*0.6,2.2,0.4,0.04,0x5b3a20,0.9);
    sakuraFlower(rig,side*0.68,2.0,0.5,0.85,0xffc2da,0xffd21c);
    var tusk=ccone(rig,0.06,0.34,side*0.24,0.78,1.28,0xf7f3ea,7,0.6);tusk.rotation.x=0.7;
  });
  var legPivots=[];
  [[-0.36,0.48],[0.36,0.48],[-0.38,-0.52],[0.38,-0.52]].forEach(function(lp,i){
    var pivot=new THREE.Group();pivot.position.set(lp[0],0.72,lp[1]);rig.add(pivot);
    var leg=caps(pivot,0.15,0.34,0,-0.3,0,0x5b3a20,0.9);
    ball(pivot,0.17,0,-0.62,0.08,0x4a3220,1,0.7,1.2,0.9);
    legPivots.push(pivot);
  });
  [[-0.3,1.42,-0.3],[0.28,1.48,-0.55],[0,1.52,-0.8]].forEach(function(mp){
    ball(rig,0.3,mp[0],mp[1],mp[2],0x37b58a,1,0.45,1,0.95);});
  var tail=caps(rig,0.11,0.55,0,1.05,-1.05,0x5b3a20,0.9);tail.rotation.x=1.0;
  sakuraFlower(rig,0,1.32,-1.42,1.0,0xffa8c8,0xffd21c);
  /* rider */
  var rider=personMesh({skin:0xc98a5e,hair:0x2fa67e,hairLight:0x9fe8c8,eye:0x07714e,
    mouth:"grin",top:0x37b58a,sleeve:0x2fa67e,collar:0xffc2da,skirt:0x2fa67e,
    skirt2:0x9fe8c8,hem:0xffd21c,belt:0x6b4a2f,cuff:0xffc2da,legColor:0xc98a5e,
    boot:0x4a3220,bootCuff:0x37b58a,hairStyle:"twin",scale:0.58});
  rider.position.set(0,1.28,-0.12);rider.rotation.x=0.12;rig.add(rider);
  var lance=new THREE.Group();lance.position.set(0.52,1.75,0.42);lance.rotation.x=1.25;rig.add(lance);
  ccyl(lance,0.032,0.032,1.8,0,0,0,0x5b3a20,8,0.85);
  var ltip=crystal(lance,0.11,0,1.05,0,0x2ee6a8);ltip.userData.noTex=true;
  g.userData={rig:rig,legL:legPivots[0],legR:legPivots[1],armL:null,armR:null,
    headG:null,hairBack:null,cape:null,wingL:null,wingR:null,tail:null};
  g.scale.setScalar(0.82);
  return g;
}

/* ---------- Phase 5 dark troop models (original Aoi designs) ---------- */
var DARK_TROOP_MESH={
  darkImp:function(){
    var g=personMesh({skin:0xc9a8e8,hair:0x3c1e7e,hairLight:0x7b4fd0,eye:0xff2b6e,
      browStyle:"determined",mouth:"grin",top:0x3c1e7e,sleeve:0x5c3a9e,collar:0xb07fe8,
      pants:0x241243,belt:0xffd21c,cuff:0xb07fe8,boot:0x1a0a30,bootCuff:0x7b4fd0,
      hairStyle:"spiky",scale:0.56});
    var u=g.userData,rig=u.rig;
    [-1,1].forEach(function(side){
      var horn=ccone(u.headG,0.09,0.42,side*0.34,0.46,-0.05,0xffd21c,8,0.4);
      horn.rotation.z=-side*0.55;
      var ear=ccone(u.headG,0.1,0.42,side*0.48,0.08,-0.02,0xc9a8e8,8,0.65);
      ear.rotation.z=-side*1.3;
    });
    addTroopWings(g,rig,0x5c3a9e,0xb07fe8,0.95);
    var sling=ball(u.armR,0.16,0.1,-0.72,0.14,0x9b5de5,1,1,1,0.35);
    sling.material=mat(0x9b5de5,0.3,0,0x5b32b8);
    var tail=caps(rig,0.05,0.5,0,0.62,-0.5,0x5c3a9e,0.7);tail.rotation.x=1.1;
    var tip=ccone(rig,0.09,0.24,0,0.42,-0.86,0xb07fe8,7,0.5);tip.rotation.x=-1.2;
    return g;
  },
  hopper:function(){
    var g=personMesh({skin:0xffe3c8,hair:0xff5f9e,hairLight:0xffc2da,eye:0x1f9e6e,
      mouth:"grin",top:0xff8fb8,sleeve:0xe56aa8,collar:0xffffff,skirt:0x37b58a,
      skirt2:0x5cf0b8,hem:0xffd21c,belt:0x6b4a2f,cuff:0xffffff,legColor:0xffe3c8,
      boot:0x07714e,bootCuff:0xffc2da,hairStyle:"twin",scale:0.56});
    var u=g.userData;
    u.rig.position.y=0.62;
    sakuraFlower(u.headG,0.36,0.4,0.26,1.0);
    var spear=new THREE.Group();spear.position.set(0.09,-0.6,0.14);spear.rotation.x=0.5;u.armR.add(spear);
    ccyl(spear,0.03,0.03,1.5,0,0.35,0,0x6b4a2f,8,0.75);
    var stip=crystal(spear,0.1,0,1.28,0,0xff4fa3);stip.userData.noTex=true;
    /* springy sakura frog mount */
    var frog=new THREE.Group();g.add(frog);
    ball(frog,0.52,0,0.5,0,0x37b58a,1.05,0.82,1.15,0.65);
    ball(frog,0.4,0,0.42,0.34,0xd9ffe9,0.95,0.7,0.9,0.7);
    [-1,1].forEach(function(side){
      ball(frog,0.16,side*0.3,0.92,0.42,0x5cf0b8,1,1,1,0.6);
      ballB(frog,0.075,side*0.3,0.96,0.55,0x241243,1,1.2,0.5);
      var leg=caps(frog,0.13,0.4,side*0.55,0.3,-0.3,0x2fa67e,0.65);leg.rotation.z=side*0.7;
      ball(frog,0.17,side*0.72,0.12,0.18,0x37b58a,1.2,0.5,1.3,0.65);
      var arm=caps(frog,0.09,0.3,side*0.42,0.28,0.5,0x2fa67e,0.65);arm.rotation.x=0.4;
    });
    sakuraFlower(frog,0,0.98,-0.25,1.1,0xffc2da,0xffd21c);
    ball(frog,0.09,-0.18,0.62,0.72,0xff9eb8,1.2,0.6,0.4,0.65);
    ball(frog,0.09,0.18,0.62,0.72,0xff9eb8,1.2,0.6,0.4,0.65);
    return g;
  },
  valkyrie:function(){
    var g=personMesh({skin:0xffe3c8,hair:0xf0442e,hairLight:0xff8a5c,eye:0x7a1020,
      browStyle:"determined",mouth:"grin",top:0x8a1a44,sleeve:0xc2185e,collar:0xffd21c,
      skirt:0xc2185e,skirt2:0xff8fb8,hem:0xffd21c,belt:0xffc21c,cuff:0xffd21c,
      legColor:0xffe3c8,boot:0x5b1028,bootCuff:0xffd21c,hairStyle:"ponytail",scale:0.74});
    var u=g.userData,rig=u.rig;
    [-1,1].forEach(function(side){
      var horn=ccone(u.headG,0.09,0.44,side*0.36,0.44,-0.05,0xe8d8ae,8,0.5);
      horn.rotation.z=-side*0.65;
      addPauldron(rig,side,0xc2185e,0xffd21c);
    });
    var axe=new THREE.Group();axe.position.set(0.09,-0.62,0.1);axe.rotation.z=-0.4;u.armR.add(axe);
    ccyl(axe,0.04,0.045,1.35,0,0.4,0,0x6b4a2f,8,0.75);
    var blade=extr(axe,[[0,0.32],[0.42,0.5],[0.5,0.1],[0.42,-0.34],[0,-0.2]],0.06,0xe8d8ae,0.02,0.92,0,0.02,0.35);
    var gem=crystal(axe,0.09,0.05,1.18,0.05,0xff4fa3);gem.userData.noTex=true;
    u.cape=addCape(rig,0x8a1a44,0xffd21c,1.0,0.8);
    return g;
  },
  witch:function(){
    var g=personMesh({skin:0xe8d8ff,hair:0x9b5de5,hairLight:0xd9c6ff,eye:0xff2b6e,
      mouth:"grin",top:0x3c1e7e,sleeve:0x5c3a9e,collar:0xb07fe8,skirt:0x3c1e7e,
      skirt2:0x7b4fd0,hem:0xb07fe8,belt:0xffc21c,apron:0x5c3a9e,cuff:0xb07fe8,
      legColor:0xe8d8ff,boot:0x241243,bootCuff:0x9b5de5,hairStyle:"long",scale:0.66});
    var u=g.userData,rig=u.rig;
    var brim=ccyl(u.headG,0.6,0.64,0.07,0,0.34,0,0x3c1e7e,18,0.75);brim.rotation.z=0.1;
    var hat=ccone(u.headG,0.42,1.0,0.06,0.86,-0.04,0x5c3a9e,16,0.75);hat.rotation.z=0.18;
    var band=ctorus(u.headG,0.42,0.05,0,0.44,0,0xff2b6e,Math.PI*2,0.4);band.rotation.x=Math.PI/2;
    var staff=new THREE.Group();staff.position.set(0.1,-0.62,0.14);staff.rotation.z=-0.12;u.armR.add(staff);
    ccyl(staff,0.035,0.045,1.7,0,0.3,0,0x4a3220,9,0.8);
    ball(staff,0.2,0,1.34,0,0xf2ecff,1,0.95,1,0.6);
    ballB(staff,0.055,-0.07,1.36,0.17,0x241243,1,1.2,0.5);
    ballB(staff,0.055,0.07,1.36,0.17,0x241243,1,1.2,0.5);
    var glow=glowSprite(0xb07fe8,1.25,0.55);glow.position.set(0,1.34,0.1);staff.add(glow);
    return g;
  },
  bowler:function(){
    var g=personMesh({skin:0xc98a5e,hair:0x1a2a5c,hairLight:0x3a5aa8,eye:0x2a5ad8,
      browStyle:"determined",mouth:"grin",top:0x2a5ad8,sleeve:0x1a3a8f,collar:0xffd21c,
      pants:0x1a2a4a,belt:0xffc21c,cuff:0x7cc6f5,forearm:0xc98a5e,boot:0x241243,
      bootCuff:0x5c8aff,hairStyle:"spiky",scale:0.8});
    var u=g.userData,rig=u.rig;
    addChestPlate(rig,0x5c8aff,0xffd21c,0x7ce8ff);
    var rock=ball(u.armR,0.34,0.16,-0.85,0.22,0x5c8aff,1,0.95,1,0.5);
    var cry=crystal(u.armR,0.13,0.16,-0.55,0.4,0x7ce8ff);cry.userData.noTex=true;
    ball(rig,0.2,0,1.02,-0.42,0x2a5ad8,1,1,1,0.6);
    return g;
  },
  frostGolem:function(){
    var g=golemMesh();g.scale.multiplyScalar(1.06);
    var rig=g.userData.rig;
    [[-0.7,2.6,-0.3],[0.7,2.6,-0.3],[0,3.15,-0.35],[-0.45,1.9,0.75],[0.45,1.9,0.75]].forEach(function(cp){
      var c=crystal(rig,0.24,cp[0],cp[1],cp[2],0x7ce8ff);c.userData.noTex=true;});
    var glow=glowSprite(0x7ce8ff,2.2,0.5);glow.position.set(0,1.6,0.7);rig.add(glow);
    return g;
  },
  lavaHound:function(){
    return dragonMesh({main:0xe05a1a,deep:0x8a2a1a,light:0xffb35c,cream:0xffd9a0},1.08);
  },
  headhunter:function(){
    var g=personMesh({skin:0xc98a5e,hair:0x1a3a2a,hairLight:0x2fa67e,eye:0x2ee6a8,
      browStyle:"determined",mouth:"grin",top:0x1a4a3a,sleeve:0x07714e,collar:0x2ee6a8,
      pants:0x14261e,belt:0xb07fe8,cuff:0x2ee6a8,boot:0x0a2418,bootCuff:0x2ee6a8,
      hairStyle:"ponytail",scarf:0xb07fe8,scale:0.64});
    var u=g.userData,rig=u.rig;
    var dart=new THREE.Group();dart.position.set(0.09,-0.62,0.16);dart.rotation.x=0.9;u.armR.add(dart);
    ccyl(dart,0.028,0.028,1.1,0,0.3,0,0x6b4a2f,8,0.75);
    var dtip=ccone(dart,0.07,0.3,0,1.0,0,0x2ee6a8,8,0.35,0x0da271);
    var vial=ball(rig,0.12,-0.3,0.72,0.28,0xb07fe8,1,1.25,1,0.35);
    vial.material=mat(0xb07fe8,0.3,0,0x7b4fd0);
    sakuraFlower(u.headG,-0.36,0.36,0.24,0.8,0x9fe8c8,0xffd21c);
    return g;
  },
  apprentice:function(){
    var g=personMesh({skin:0xffe3c8,hair:0x2fa67e,hairLight:0x9fe8c8,eye:0x07714e,
      mouth:"open",top:0xeafff2,sleeve:0x9fe8c8,collar:0xffc21c,skirt:0x37b58a,
      skirt2:0x5cf0b8,hem:0xffd21c,belt:0xffc21c,apron:0xffffff,cuff:0xffc21c,
      legColor:0xffe3c8,boot:0x07714e,bootCuff:0xffffff,hairStyle:"bun",scale:0.62});
    var u=g.userData,rig=u.rig;
    var halo=ctorus(u.headG,0.34,0.035,0,0.58,-0.02,0x2ee6a8,Math.PI*2,0.3);
    halo.rotation.x=Math.PI/2.25;
    var staff=new THREE.Group();staff.position.set(0.1,-0.62,0.14);staff.rotation.z=-0.1;u.armR.add(staff);
    ccyl(staff,0.032,0.042,1.6,0,0.28,0,0x6b4a2f,9,0.75);
    var orb=ball(staff,0.16,0,1.24,0,0x2ee6a8,1,1.25,1,0.3);orb.material=mat(0x2ee6a8,0.25,0,0x0da271);
    sakuraFlower(staff,-0.18,1.0,0.08,0.85,0xffc2da,0xffd21c);
    addCape(rig,0x2fa67e,0xffd21c,0.95,0.55);
    return g;
  },
  druid:function(){
    var g=personMesh({skin:0xe8b88a,hair:0x37b58a,hairLight:0x9fe8c8,eye:0x07714e,
      mouth:"grin",top:0x2fa67e,sleeve:0x37b58a,collar:0xffc2da,pants:0x2a4a2a,
      belt:0x6b4a2f,cuff:0xffc2da,boot:0x4a3220,bootCuff:0x37b58a,
      hairStyle:"long",scale:0.7});
    var u=g.userData,rig=u.rig;
    [-1,1].forEach(function(side){
      tubeBetween(u.headG,side*0.3,0.42,-0.05,side*0.55,0.85,-0.15,0.045,0x5b3a20,0.9);
      tubeBetween(u.headG,side*0.45,0.66,-0.1,side*0.72,0.78,-0.05,0.03,0x5b3a20,0.9);
      ball(rig,0.16,side*0.42,1.18,-0.1,0x37b58a,1.15,0.6,1.15,0.9);
    });
    var staff=new THREE.Group();staff.position.set(0.1,-0.62,0.14);staff.rotation.z=-0.12;u.armR.add(staff);
    ccyl(staff,0.04,0.05,1.75,0,0.32,0,0x5b3a20,9,0.9);
    var orb=ball(staff,0.17,0,1.36,0,0x5cf0b8,1,1.2,1,0.35);orb.material=mat(0x5cf0b8,0.3,0,0x0da271);
    sakuraFlower(staff,0.16,1.12,0.1,0.9,0xffc2da,0xffd21c);
    return g;
  },
  furnace:function(){
    var g=new THREE.Group();blobShadow(g,0.85);
    var rig=new THREE.Group();rig.name="rig";g.add(rig);
    cbox(rig,1.15,1.25,1.05,0,1.0,0,0x4a3220,0.85);
    cbox(rig,0.85,0.75,0.14,0,0.95,0.55,0xff8a3c,0.5,0xe05a1a);
    var flame=ccone(rig,0.3,0.75,0,1.05,0.62,0xffd21c,9,0.45,0xff8a3c);
    ccyl(rig,0.24,0.3,0.85,0,2.0,-0.15,0x6b4a2f,12,0.85);
    var smoke=ball(rig,0.3,0,2.62,-0.15,0x9a86b8,1,0.8,1,0.9);
    ballB(rig,0.09,-0.28,1.45,0.54,0xffe97a,1,1.2,0.5);
    ballB(rig,0.09,0.28,1.45,0.54,0xffe97a,1,1.2,0.5);
    [-1,1].forEach(function(side){
      var arm=caps(rig,0.14,0.55,side*0.72,0.95,0,0x6b4a2f,0.85);arm.rotation.z=side*0.35;
      ball(rig,0.2,side*0.88,0.42,0.05,0x4a3220,1,0.9,1,0.85);
      var leg=caps(rig,0.16,0.35,side*0.34,0.28,0,0x4a3220,0.85);
      cbox(rig,0.34,0.16,0.5,side*0.34,0.08,0.1,0x33334d,0.8);
      var cry=crystal(rig,0.14,side*0.5,1.78,0.35,0xff8a3c);cry.userData.noTex=true;
    });
    var glow=glowSprite(0xff8a3c,1.9,0.55);glow.position.set(0,1.05,0.75);rig.add(glow);
    g.userData={rig:rig,legL:null,legR:null,armL:null,armR:null,headG:null,hairBack:null,cape:null,wingL:null,wingR:null,tail:null};
    g.scale.setScalar(0.82);
    return g;
  },
  ruinWitch:function(){
    var g=personMesh({skin:0xd9c6ff,hair:0x5c4a86,hairLight:0x9a86b8,eye:0xff2b6e,
      browStyle:"determined",mouth:"grin",top:0x241243,sleeve:0x3c1e7e,collar:0x9b5de5,
      skirt:0x241243,skirt2:0x5c3a9e,hem:0x9b5de5,belt:0xffc21c,apron:0x3c1e7e,
      cuff:0x9b5de5,legColor:0xd9c6ff,boot:0x1a0a30,bootCuff:0x7b4fd0,
      hairStyle:"long",scale:0.78});
    var u=g.userData,rig=u.rig;
    var brim=ccyl(u.headG,0.64,0.68,0.07,0,0.36,0,0x241243,18,0.75);brim.rotation.z=0.12;
    var hat=ccone(u.headG,0.44,1.15,0.08,0.95,-0.05,0x3c1e7e,16,0.75);hat.rotation.z=0.2;
    [-1,1].forEach(function(side){
      var horn=ccone(u.headG,0.08,0.4,side*0.4,0.5,-0.05,0xd9c6ff,8,0.5);
      horn.rotation.z=-side*0.6;
    });
    var staff=new THREE.Group();staff.position.set(0.1,-0.62,0.14);staff.rotation.z=-0.12;u.armR.add(staff);
    ccyl(staff,0.04,0.05,1.85,0,0.35,0,0x2a1a3a,9,0.85);
    var orb=ball(staff,0.22,0,1.5,0,0x9b5de5,1,1.2,1,0.3);orb.material=mat(0x9b5de5,0.25,0,0x5b32b8);
    var ring=ctorus(staff,0.32,0.04,0,1.48,0,0xff2b6e,Math.PI*2,0.35);ring.rotation.x=0.4;
    var glow=glowSprite(0x9b5de5,1.5,0.55);glow.position.set(0,1.5,0.1);staff.add(glow);
    u.cape=addCape(rig,0x241243,0x9b5de5,1.1,0.85);
    return g;
  },
  skeleton:function(){return skeletonMesh(0.56,0xf2ecff);},
  ruinSkeleton:function(){return skeletonMesh(0.64,0xd9c6ff);},
  bigSkeleton:function(){return skeletonMesh(0.98,0xe8d8ff);},
  lavaPup:function(){return dragonMesh({main:0xff8a3c,deep:0xc25a1a,light:0xffd9a0,cream:0xfff3e0},0.4);},
  fireMite:function(){
    var g=new THREE.Group();blobShadow(g,0.34);
    var rig=new THREE.Group();rig.name="rig";g.add(rig);
    ball(rig,0.34,0,0.42,0,0xff8a3c,1,0.92,1,0.55);
    ball(rig,0.25,0,0.34,0.16,0xffd9a0,1,0.85,0.8,0.6);
    var flame=ccone(rig,0.17,0.5,0,0.92,-0.05,0xffd21c,9,0.45,0xff8a3c);
    ballB(rig,0.06,-0.12,0.48,0.3,0x7a1020,1,1.25,0.5);
    ballB(rig,0.06,0.12,0.48,0.3,0x7a1020,1,1.25,0.5);
    [-1,1].forEach(function(side){
      var leg=caps(rig,0.07,0.16,side*0.2,0.14,0.05,0xe05a1a,0.65);leg.rotation.z=side*0.5;
      var arm=caps(rig,0.06,0.14,side*0.36,0.42,0.08,0xe05a1a,0.65);arm.rotation.z=side*0.9;
    });
    var glow=glowSprite(0xff8a3c,1.1,0.55);glow.position.set(0,0.6,0.15);rig.add(glow);
    g.userData={rig:rig,legL:null,legR:null,armL:null,armR:null,headG:null,hairBack:null,cape:null,wingL:null,wingR:null,tail:null};
    return g;
  },
  golemite:function(){
    var g=golemMesh();g.scale.multiplyScalar(0.58);return g;
  }
};
function skeletonMesh(scale,bone){
  var g=personMesh({skin:bone,hair:0x2a2a3a,hairLight:0x4a4a6e,eye:0x241243,
    mouth:"grin",top:bone,sleeve:bone,collar:0x8a8474,pants:0x8a8474,
    belt:0x4a3220,cuff:bone,forearm:bone,boot:0x4a3220,bootCuff:bone,
    hairStyle:"none",scale:scale});
  var u=g.userData,rig=u.rig;
  ball(u.headG,0.44,0,0.05,-0.03,bone,1,0.95,0.95,0.65);
  ballB(u.headG,0.09,-0.16,0.02,0.38,0x241243,1,1.2,0.5);
  ballB(u.headG,0.09,0.16,0.02,0.38,0x241243,1,1.2,0.5);
  [-0.12,-0.04,0.04,0.12].forEach(function(tx){
    cbox(u.headG,0.045,0.14,0.04,tx,-0.3,0.38,0xffffff,0.6);});
  [0.82,0.95,1.08].forEach(function(ry){
    var rib=ctorus(rig,0.3,0.035,0,ry,0.05,bone,Math.PI,0.65);
    rib.rotation.x=Math.PI/2;rib.rotation.z=Math.PI;});
  var sword=makeSword(0xd9d2c2,0x8a8474,0x9b5de5,0.7,0.075);
  sword.position.set(0.09,-0.6,0.06);sword.rotation.z=-0.4;u.armR.add(sword);
  var shield=makeShield(0x8a8474,0x4a3220,0xd9d2c2,0x6b5a44);
  shield.scale.setScalar(0.65);shield.position.set(-0.13,-0.42,0.16);shield.rotation.y=0.3;u.armL.add(shield);
  return g;
}

var NEW_TROOP_MESH={
  swordsman:function(){
    var g=personMesh({skin:0xffd9b3,hair:0x4a3220,hairLight:0x8a5a33,eye:0x5b3a20,
      browStyle:"determined",mouth:"grin",top:0xff8fb8,sleeve:0xe56aa8,collar:0xffffff,
      pants:0x7a2e4d,belt:0xffd21c,cuff:0xffffff,boot:0x5b3a20,bootCuff:0xffc2da,
      hairStyle:"spiky",scale:0.62});
    var u=g.userData,rig=u.rig;
    var band=ctorus(u.headG,0.43,0.07,0,0.22,0,0xf0442e,Math.PI*2,0.75);band.rotation.x=Math.PI/2-0.18;
    sakuraFlower(u.headG,0.4,0.3,0.2,0.8);
    var sword=makeSword(0xffe9f5,0xffd21c,0xff4fa3,0.82,0.085);
    sword.position.set(0.09,-0.6,0.06);sword.rotation.z=-0.35;u.armR.add(sword);
    var buckler=makeShield(0xff8fb8,0xffd21c,0xffffff,0xe56aa8);
    buckler.scale.setScalar(0.72);buckler.position.set(-0.14,-0.42,0.16);buckler.rotation.y=0.3;u.armL.add(buckler);
    return g;
  },
  lootRunner:function(){
    var g=personMesh({skin:0xc98a5e,hair:0x1a1a2a,hairLight:0x3a3a5c,eye:0xffc21c,
      mouth:"grin",top:0x2fa67e,sleeve:0x37b58a,collar:0xffd21c,pants:0x2a3a2a,
      belt:0xffc21c,cuff:0xffd21c,boot:0x2a1a3a,bootCuff:0xffd21c,hairStyle:"cap",
      capColor:0xffd21c,scale:0.58});
    var u=g.userData,rig=u.rig;
    [-1,1].forEach(function(side){
      var ear=ccone(u.headG,0.1,0.4,side*0.47,0.1,-0.02,0xc98a5e,8,0.65);ear.rotation.z=-side*1.3;});
    var sack=new THREE.Group();sack.position.set(0,1.0,-0.42);rig.add(sack);
    ball(sack,0.42,0,0,0,0xb08968,1,1.1,0.9,0.9);
    ccyl(sack,0.14,0.2,0.22,0,0.48,0,0x8a5a33,10,0.85);
    [[-0.14,0.56],[0.1,0.6],[0,0.5]].forEach(function(cp){
      var coin=ccyl(sack,0.09,0.09,0.035,cp[0],cp[1],0.05,0xffd21c,12,0.3);coin.rotation.x=0.7;});
    var gem=crystal(sack,0.1,0.2,0.34,-0.3,0x19d3c5);gem.userData.noTex=true;
    var knife=makeSword(0xeef4ff,0xffc21c,0xffd21c,0.5,0.07);
    knife.position.set(0.09,-0.6,0.06);knife.rotation.z=-0.5;u.armR.add(knife);
    return g;
  },
  wallSapper:function(){
    var g=personMesh({skin:0xffd9b3,hair:0x2a1a3a,hairLight:0x5c4a86,eye:0xf0442e,
      browStyle:"determined",mouth:"grin",top:0x4a3a6b,sleeve:0x33334d,collar:0xff8a3c,
      pants:0x2a2a3a,belt:0xff8a3c,cuff:0xffd21c,boot:0x1a1a2a,bootCuff:0xff8a3c,
      hairStyle:"cap",capColor:0x33334d,scale:0.6});
    var u=g.userData,rig=u.rig;
    var barrel=new THREE.Group();barrel.position.set(0,1.05,-0.44);rig.add(barrel);
    ccyl(barrel,0.4,0.4,0.85,0,0,0,0x8a5a33,14,0.85);
    [-0.28,0.28].forEach(function(by){
      var hoop=ctorus(barrel,0.41,0.045,0,by,0,0xf0442e,Math.PI*2,0.6);hoop.rotation.x=Math.PI/2;});
    var fuse=ctorus(barrel,0.16,0.025,0.1,0.55,0,0xffd21c,Math.PI*1.2,0.5);fuse.rotation.z=-0.5;
    var spark=crystal(barrel,0.09,0.26,0.68,0,0xffd21c);spark.userData.noTex=true;
    var glow=glowSprite(0xffd21c,0.8,0.6);glow.position.set(0.26,0.68,0);barrel.add(glow);
    cbox(barrel,0.5,0.16,0.05,0,0,-0.41,0xffffff,0.6);
    var charge=new THREE.Group();charge.position.set(0.02,-0.78,0.3);u.armR.add(charge);
    ccyl(charge,0.09,0.09,0.42,0,0,0,0xf0442e,10,0.6);
    ccyl(charge,0.09,0.09,0.42,0.16,0.05,0,0xff8a3c,10,0.6);
    return g;
  },
  giant:function(){
    var g=personMesh({skin:0xe8b88a,hair:0x19a7c8,hairLight:0x7ce8ff,eye:0x0e7a8f,
      browStyle:"determined",mouth:"grin",top:0x19a7c8,sleeve:0x0e7a8f,collar:0xffd21c,
      pants:0x2a4a6b,belt:0xffc21c,cuff:0x19d3c5,forearm:0xe8b88a,boot:0x4a3220,
      bootCuff:0x19d3c5,bootTrim:0xffd21c,hairStyle:"spiky",scale:1.02});
    var u=g.userData,rig=u.rig;
    addChestPlate(rig,0xbdf3ff,0xffc21c,0x19d3c5);
    addPauldron(rig,-1,0x19d3c5,0xffd21c);addPauldron(rig,1,0x19d3c5,0xffd21c);
    [-1,1].forEach(function(side){
      var fist=ball(side<0?u.armL:u.armR,0.21,side*0.1,-0.68,0.05,0xe8b88a,1.1,0.95,1.1,0.6);
      var knuckle=crystal(side<0?u.armL:u.armR,0.09,side*0.1,-0.66,0.24,0x19d3c5);
      knuckle.userData.noTex=true;
      var horn=ccone(u.headG,0.09,0.42,side*0.34,0.44,-0.05,0xffd21c,8,0.4);
      horn.rotation.z=-side*0.55;
    });
    var beltGem=crystal(rig,0.13,0,0.66,0.34,0x19d3c5);beltGem.userData.noTex=true;
    return g;
  },
  wizard:function(){
    var g=personMesh({skin:0xffe3c8,hair:0xd9c6ff,hairLight:0xffffff,eye:0x7b4fd0,
      mouth:"open",top:0x5b32b8,sleeve:0x7b4fd0,collar:0xffd21c,skirt:0x5b32b8,
      skirt2:0x9b5de5,hem:0xffd21c,belt:0xffc21c,apron:0x7b4fd0,cuff:0xffd21c,
      legColor:0xffe3c8,boot:0x3c1e7e,bootCuff:0x9b5de5,hairStyle:"long",scale:0.66});
    var u=g.userData,rig=u.rig;
    var brim=ccyl(u.headG,0.58,0.62,0.07,0,0.34,0,0x5b32b8,18,0.75);brim.rotation.z=0.08;
    var hat=ccone(u.headG,0.4,0.95,0.05,0.82,-0.04,0x7b4fd0,16,0.75);hat.rotation.z=0.16;
    var hatBand=ctorus(u.headG,0.4,0.05,0,0.42,0,0xffd21c,Math.PI*2,0.4);hatBand.rotation.x=Math.PI/2;
    var star=crystal(u.headG,0.1,0.22,1.22,-0.04,0xffd21c);star.userData.noTex=true;
    sakuraFlower(u.headG,-0.42,0.42,0.24,0.85,0xffc2da,0xffd21c);
    var staff=new THREE.Group();staff.position.set(0.1,-0.62,0.14);staff.rotation.z=-0.12;u.armR.add(staff);
    ccyl(staff,0.035,0.045,1.7,0,0.3,0,0x6b4a2f,9,0.7);
    var orb=ball(staff,0.19,0,1.32,0,0x9b5de5,1,1.15,1,0.3);orb.material=mat(0x9b5de5,0.25,0,0x5b32b8);
    var ring=ctorus(staff,0.28,0.035,0,1.3,0,0xffd21c,Math.PI*2,0.35);ring.rotation.x=0.4;
    var glow=glowSprite(0xb07fe8,1.3,0.55);glow.position.set(0,1.32,0);staff.add(glow);
    return g;
  },
  paladin:function(){
    var g=personMesh({skin:0xffd9b3,hair:0xffd21c,hairLight:0xffe97a,eye:0x2a5ad8,
      browStyle:"determined",mouth:"grin",top:0xf7f3ea,sleeve:0xe8d8ae,collar:0xffc21c,
      pants:0x8a7a5c,belt:0xffc21c,cuff:0xffd21c,forearm:0xf7f3ea,boot:0x6b5a3a,
      bootCuff:0xffd21c,bootTrim:0xffffff,hairStyle:"none",scale:0.94});
    var u=g.userData,rig=u.rig;
    ball(u.headG,0.48,0,0.18,-0.08,0xf7f3ea,1,0.94,1,0.3);
    ccyl(u.headG,0.475,0.485,0.1,0,0.22,-0.05,0xffc21c,20,0.3);
    cbox(u.headG,0.1,0.34,0.05,0,-0.1,0.42,0xffd21c,0.3);
    [-1,1].forEach(function(side){
      var wing=extr(u.headG,[[0,0],[0.5,0.34],[0.56,0.08],[0.3,-0.02],[0.44,-0.2],[0.08,-0.14]],
        0.05,0xffffff,side*0.42,0.3,-0.05,0.02,0.5);
      wing.scale.x=side;wing.rotation.y=side*0.4;
      var horn=ccone(u.headG,0.07,0.4,side*0.3,0.55,-0.1,0xffd21c,8,0.35);
      horn.rotation.z=-side*0.4;
    });
    var gem=crystal(u.headG,0.1,0,0.32,0.43,0x19d3c5);gem.userData.noTex=true;
    addChestPlate(rig,0xffffff,0xffc21c,0x19d3c5);
    addPauldron(rig,-1,0xf7f3ea,0xffc21c);addPauldron(rig,1,0xf7f3ea,0xffc21c);
    u.cape=addCape(rig,0x2a7ad8,0xffd21c,1.05,0.95);
    var shield=makeShield(0xffffff,0xffc21c,0x19d3c5,0xdff4ff);
    shield.scale.setScalar(1.25);shield.position.set(-0.18,-0.46,0.22);shield.rotation.y=0.3;u.armL.add(shield);
    var sword=makeSword(0xffffff,0xffc21c,0x19d3c5,1.45,0.15,0xbdf3ff);
    sword.position.set(0.1,-0.62,0.06);sword.rotation.z=-0.3;u.armR.add(sword);
    var glow=glowSprite(0xffe97a,1.5,0.45);glow.position.set(0,0.9,0);sword.add(glow);
    return g;
  },
  miner:function(){
    var g=personMesh({skin:0xe8b88a,hair:0x4a3220,hairLight:0x6b4a2f,eye:0x5b3a20,
      mouth:"grin",top:0xff8a3c,sleeve:0xe05a1a,collar:0xffd21c,pants:0x4a3a2a,
      belt:0x6b4a2f,cuff:0xffd21c,boot:0x2a1a3a,bootCuff:0xff8a3c,hairStyle:"none",scale:0.62});
    var u=g.userData,rig=u.rig;
    ball(u.headG,0.47,0,0.2,-0.06,0xffd21c,1,0.8,1,0.45);
    ccyl(u.headG,0.52,0.54,0.07,0,0.16,-0.04,0xe08a00,18,0.5);
    var lamp=ball(u.headG,0.11,0,0.3,0.42,0xfff3b0,1,1,0.7,0.3);
    lamp.material=mat(0xfff3b0,0.25,0,0xffd21c);
    var glow=glowSprite(0xffe97a,0.95,0.6);glow.position.set(0,0.3,0.5);u.headG.add(glow);
    var pack=new THREE.Group();pack.position.set(0,0.98,-0.4);rig.add(pack);
    cbox(pack,0.55,0.7,0.34,0,0,0,0x6b4a2f,0.85);
    var cry=crystal(pack,0.13,-0.14,0.42,-0.1,0x19d3c5);cry.userData.noTex=true;
    var cry2=crystal(pack,0.1,0.16,0.4,-0.08,0xff4fa3);cry2.userData.noTex=true;
    var pick=new THREE.Group();pick.position.set(0.09,-0.6,0.1);pick.rotation.z=-0.4;u.armR.add(pick);
    ccyl(pick,0.035,0.04,1.05,0,0.25,0,0x8a5a33,8,0.75);
    var arc=ctorus(pick,0.42,0.05,0,0.78,0,0x9aa4b8,Math.PI*0.95,0.35);arc.rotation.z=0.08;
    return g;
  },
  yeti:function(){
    var g=personMesh({skin:0xbdf3ff,hair:0xffffff,hairLight:0xeaffff,eye:0x0e7a8f,
      mouth:"grin",top:0xeaffff,sleeve:0xbdf3ff,collar:0x7ce8ff,pants:0x9fd8f0,
      belt:0x7ce8ff,cuff:0xffffff,forearm:0xeaffff,boot:0x7ce8ff,bootCuff:0xffffff,
      hairStyle:"spiky",scale:0.96});
    var u=g.userData,rig=u.rig;
    [-1,1].forEach(function(side){
      var horn=ccone(u.headG,0.1,0.5,side*0.36,0.42,-0.05,0x7ce8ff,8,0.45);
      horn.rotation.z=-side*0.6;
      ball(side<0?u.armL:u.armR,0.2,side*0.1,-0.68,0.05,0xeaffff,1.1,0.95,1.1,0.7);
      [-0.08,0.08].forEach(function(fx){
        var claw=ccone(side<0?u.armL:u.armR,0.035,0.16,side*0.1+fx,-0.8,0.2,0xffffff,6,0.5);
        claw.rotation.x=0.8;});
    });
    [[-0.3,1.5,-0.35],[0,1.62,-0.42],[0.3,1.5,-0.35]].forEach(function(sp){
      var c=crystal(rig,0.16,sp[0],sp[1],sp[2],0x7ce8ff);c.userData.noTex=true;});
    var basket=new THREE.Group();basket.position.set(0,0.95,-0.48);rig.add(basket);
    ccyl(basket,0.4,0.3,0.5,0,0,0,0x8a5a33,12,0.85);
    [[-0.16,0.32],[0.14,0.36],[0,0.28]].forEach(function(mp){
      ball(basket,0.15,mp[0],mp[1],0,0xbdf3ff,1,0.92,1,0.55);
      ballB(basket,0.035,mp[0]-0.05,mp[1]+0.03,0.13,0x0e4a8f,1,1.2,0.5);
      ballB(basket,0.035,mp[0]+0.05,mp[1]+0.03,0.13,0x0e4a8f,1,1.2,0.5);});
    ball(rig,0.16,0,1.02,0.3,0x7ce8ff,1,1.2,0.6,0.45);
    return g;
  },
  titan:function(){
    var g=personMesh({skin:0x8a7ab0,hair:0x19d3c5,hairLight:0x7bf0e2,eye:0x19f0e0,
      browStyle:"determined",mouth:"grin",top:0x4a3a6b,sleeve:0x5c4a86,collar:0x19d3c5,
      pants:0x33334d,belt:0xffc21c,cuff:0x19d3c5,forearm:0x8a7ab0,boot:0x241243,
      bootCuff:0x19d3c5,bootTrim:0xffd21c,hairStyle:"spiky",scale:1.12});
    var u=g.userData,rig=u.rig;
    addChestPlate(rig,0x5c4a86,0x19d3c5,0x19f0e0);
    [-1,1].forEach(function(side){
      ball(rig,0.3,side*0.44,1.16,0,0x5c4a86,1.2,0.85,1.2,0.7);
      var spike=crystal(rig,0.2,side*0.52,1.52,-0.08,0x19d3c5);spike.userData.noTex=true;
      ball(side<0?u.armL:u.armR,0.23,side*0.11,-0.7,0.05,0x6e5a92,1.1,0.95,1.1,0.8);
      var knuckle=crystal(side<0?u.armL:u.armR,0.1,side*0.11,-0.68,0.26,0x19f0e0);
      knuckle.userData.noTex=true;
    });
    [[-0.24,0.5],[0,0.62],[0.24,0.5]].forEach(function(cp){
      var c=crystal(u.headG,0.13,cp[0],cp[1],-0.1,0x19d3c5);c.userData.noTex=true;});
    var core=crystal(rig,0.2,0,1.0,0.36,0x19f0e0);core.userData.noTex=true;
    var glow=glowSprite(0x19f0e0,1.6,0.5);glow.position.set(0,1.0,0.45);rig.add(glow);
    var aura=ctorus(g,1.05,0.05,0,0.1,0,0x19f0e0,Math.PI*2,0.4,0x19d3c5);
    aura.rotation.x=Math.PI/2;
    return g;
  },
  thrower:function(){
    var g=personMesh({skin:0xffe3c8,hair:0xff6fae,hairLight:0xffc2da,eye:0x1f9e6e,
      mouth:"open",top:0x2fa67e,sleeve:0x37b58a,collar:0xffc2da,skirt:0xff8fb8,
      skirt2:0xff5f9e,hem:0xffffff,belt:0x8a5a33,apron:0xffffff,cuff:0xffc2da,
      legColor:0xffe3c8,boot:0x8a5a33,bootCuff:0xffc2da,hairStyle:"twin",scale:0.78});
    var u=g.userData,rig=u.rig;
    sakuraFlower(u.headG,0.36,0.4,0.26,1.15);
    var sack=new THREE.Group();sack.position.set(-0.1,1.05,-0.45);rig.add(sack);
    ball(sack,0.5,0,0,0,0xff8fb8,1,1.1,0.9,0.8);
    [[-0.2,0.42],[0.16,0.48],[0,0.36]].forEach(function(bp){
      ball(sack,0.2,bp[0],bp[1],0.05,0xffc2da,1,0.92,1,0.7);
      sakuraFlower(sack,bp[0],bp[1]+0.12,0.2,0.7);});
    var held=new THREE.Group();held.position.set(0.05,-0.78,0.3);u.armR.add(held);
    ball(held,0.3,0,0,0,0xff6fae,1,0.95,1,0.65);
    sakuraFlower(held,0,0.22,0.18,1.0,0xffffff,0xffd21c);
    var glow=glowSprite(0xff8fd0,1.0,0.45);glow.position.set(0,0.1,0.1);held.add(glow);
    return g;
  }
};

function spawnVillagers(){
  villagers=[];
  var looks=[
    {o:{skin:0xffd9b3,hair:0x3a2a1a,hairLight:0x6b4a2f,eye:0x5b3a20,top:0xff8a5c,
        pants:0x2a5a8a,belt:0x5b3a20,boot:0x6b4a2f,hairStyle:"spiky",scarf:0x19a79b}},
    {o:{skin:0xc98a5e,hair:0x22223a,hairLight:0x4a4a6e,eye:0x3a2a1a,top:0x19a79b,
        skirt:0xff8a5c,skirt2:0xf0442e,hem:0xffffff,belt:0xffc21c,boot:0x8a5a33,
        hairStyle:"bun",basket:true}},
    {o:{skin:0xffe3c8,hair:0xff4f8f,hairLight:0xffa8c8,eye:0x9e2a5e,top:0xf7f3ea,
        skirt:0xffc2da,skirt2:0xff8fb8,hem:0xffffff,belt:0xffc21c,boot:0xc22e7d,
        hairStyle:"long",mouth:"open"}},
    {o:{skin:0x8a5a3a,hair:0x22223a,hairLight:0x4a4a6e,eye:0x2a1a3a,top:0xffc21c,
        pants:0x7a4a2b,belt:0x5b3a20,apron:0xffffff,boot:0x5b3a20,
        hairStyle:"cap",capColor:0x2a9db8}},
    {o:{skin:0xffd9b3,hair:0x19a79b,hairLight:0x7bf0e2,eye:0x0e7a8f,top:0x7b4fd0,
        skirt:0xc9b8ff,skirt2:0x9b5de5,hem:0xffffff,belt:0xffd21c,boot:0x5b32b8,
        hairStyle:"ponytail"}},
    {o:{skin:0xc98a5e,hair:0x6b3a1a,hairLight:0xa86a3a,eye:0x5b3a20,top:0x2a9db8,
        pants:0x5b3a20,belt:0x3a2a1a,boot:0x4a3220,hairStyle:"hat",basket:true}},
    {o:{skin:0xffe3c8,hair:0xffc21c,hairLight:0xffe97a,eye:0x2a7a4d,top:0xf0442e,
        skirt:0xff8a5c,skirt2:0xf0442e,hem:0xfff3b0,belt:0xffffff,boot:0x8a2a1a,
        hairStyle:"twin",mouth:"open"}},
  ];
  looks.forEach(function(look,i){
    if(!villagerCache[i]){
      look.o.scale=0.64;
      var tpl=personMesh(look.o);
      mergeCharacter(tpl);
      tpl.userData={};
      tpl.traverse(function(o){if(o.geometry)o.geometry.userData.shared=true;});
      villagerCache[i]=tpl;
    }
    var m=villagerCache[i].clone(true);
    m.userData={};
    ["legL","legR","armL","armR","rig","headG","hairBack"].forEach(function(n){
      m.userData[n]=m.getObjectByName(n)||null;
    });
    // spawn on verified free tiles: plaza corners + the four roads
    var spawnTiles=[[19,19],[24,24],[24,19],[20,24],[22,24],[12,22],[30,22]];
    var occ=homeOccupancy();
    var st=nearestFreeTile(occ,spawnTiles[i][0],spawnTiles[i][1]);
    m.position.set(st.gx-GRID/2+0.5,0,st.gz-GRID/2+0.5);
    resolveCollision(m.position,S.buildings,[QUEEN_DAIS],0.32);
    /* jobs: 0 sweep, 1 carry crate, 2 water flowers, 3 chat pair,
       4 basket lift, 5 wave/clap, 6 sweep — each with its own prop */
    var job=i, broom=null, prop=null;
    if(job===0||job===6){
      broom=new THREE.Group();
      var stick=cyl(broom,0.03,0.03,1.15,0,0.45,0,0x8a5a33,6);stick.rotation.z=0.42;
      var brush=cone(broom,0.17,0.42,0.26,0.02,0,0xd9b86a,8);brush.rotation.z=2.75;
      mergeStatic(broom,null,{strength:0});
      broom.position.set(0.32,0.06,0.42);broom.rotation.y=0.5;broom.visible=false;
      m.add(broom);
    }else if(job===1){
      prop=new THREE.Group();
      box(prop,0.52,0.44,0.44,0,0,0,0xb08968);
      box(prop,0.56,0.09,0.48,0,0.24,0,0x8a5a33);
      sph(prop,0.13,-0.12,0.34,0.05,0xff8fb8,0.9);sph(prop,0.12,0.13,0.34,-0.04,0xffc21c,0.9);
      mergeStatic(prop,null,{strength:0});
      prop.position.set(0,0.72,0.42);m.add(prop);
    }else if(job===2){
      prop=new THREE.Group();
      cyl(prop,0.17,0.2,0.3,0,0,0,0x19a79b,10);
      var spout=cyl(prop,0.035,0.06,0.42,0.26,-0.02,0.1,0x14665c,7);spout.rotation.z=-1.05;
      sph(prop,0.08,0.44,-0.16,0.1,0x7fe8f2,0.8);
      var drops=new THREE.Group();drops.name="drops";prop.add(drops);
      for(var dri=0;dri<4;dri++){
        var dr=sph(drops,0.035,0.46+dri*0.05,-0.3-dri*0.13,0.1,0x7fe8f2,1.3);
        dr.material=new THREE.MeshBasicMaterial({color:0x9fe8ff,transparent:true,opacity:0.85});
        dr.castShadow=false;
      }
      mergeStatic(prop,null,{strength:0});
      prop.position.set(0.38,0.62,0.34);prop.visible=false;m.add(prop);
    }
    worldGroup.add(m);
    villagers.push({mesh:m,tx:m.position.x,tz:m.position.z,path:null,pathI:0,
      wait:0.4+Math.random()*2.4,stuckT:0,lastX:m.position.x,lastZ:m.position.z,
      ph:Math.random()*6,basket:!!look.o.basket,job:job,broom:broom,prop:prop});
  });
}
var campTplCache={};
function campFigureMesh(kind){
  if(!campTplCache[kind]){
    var tpl=troopMesh(kind);
    var tplU=tpl.userData;tpl.userData={};
    mergeStatic(tpl,[tplU.armL,tplU.armR,tplU.headG,tplU.hairBack,tplU.cape,
      tplU.wingL,tplU.wingR,tplU.tail,tplU.shadow],{strength:0.55});
    tpl.traverse(function(o){if(o.geometry)o.geometry.userData.shared=true;});
    campTplCache[kind]=tpl;
  }
  var m=campTplCache[kind].clone(true);
  m.userData={};
  ["armL","armR","headG","hairBack","cape","wingL","wingR","tail","rig"].forEach(function(n){
    m.userData[n]=m.getObjectByName(n)||null;});
  m.userData.shadow=m.getObjectByName("blobShadow")||null;
  return m;
}
function refreshCampFigures(){
  campFigures.forEach(function(f){worldGroup.remove(f);});
  campProps.forEach(function(f){worldGroup.remove(f);});
  campFigures=[];campProps=[];
  if(mode!=="home")return;
  var camp=null;
  S.buildings.forEach(function(b){if(b.type==="camp"&&!camp)camp=b;});
  if(!camp)return;
  var c=buildingCenter(camp), occ=homeOccupancy(), placed=[];
  /* Neat parade formation in FRONT of the camp (south), every unit in its
     own spot with clear gaps: knights front row, archers back row, golem
     apart on the west end, dragon perched on its own rock on the east end.
     Slot spacing 1.35 > character width, so nothing ever overlaps. */
  /* distinct slots per type: knights own the front rows, archers the back
     rows — no two units ever compete for the same formation spot */
  var knightRow=[[-2.7,4.6],[-1.05,4.6],[0.6,4.6],[2.25,4.6]];
  var knightRow2=[[-1.9,6.35],[-0.25,6.35],[1.4,6.35],[3.05,6.35]];
  var archerRow=[[-1.9,2.85],[-0.25,2.85],[1.4,2.85],[3.05,2.85]];
  var archerRow2=[[-2.7,1.1],[-1.05,1.1],[0.6,1.1],[2.25,1.1]];
  var bomberRow=[[-2.7,8.05],[-1.05,8.05],[0.6,8.05],[2.25,8.05]];
  function paradeRow(z){return [[-4.6,z],[-2.95,z],[-1.3,z],[0.35,z],[2.0,z],[3.65,z],[5.3,z]];}
  var plan=[
    {kind:"golem", spots:[[-4.75,4.6]]},
    {kind:"knight", spots:knightRow.concat(knightRow2)},
    {kind:"archer", spots:archerRow.concat(archerRow2)},
    {kind:"swordsman", spots:paradeRow(9.8)},
    {kind:"bomber", spots:bomberRow},
    {kind:"lootRunner", spots:paradeRow(11.45)},
    {kind:"wallSapper", spots:paradeRow(13.1)},
    {kind:"wizard", spots:paradeRow(9.8).reverse()},
    {kind:"miner", spots:paradeRow(11.45).reverse()},
    {kind:"giant", spots:[[-4.75,6.4],[-4.75,8.2]]},
    {kind:"paladin", spots:[[5.55,8.05]]},
    {kind:"yeti", spots:[[-4.75,9.9]]},
    {kind:"titan", spots:[[5.55,9.8]]},
    {kind:"rootRider", spots:[[5.55,11.5]]},
    {kind:"thrower", spots:[[-4.75,11.6]]},
    {kind:"healer", spots:[[-4.7,1.35],[-4.7,3.05]]},
    {kind:"rider", spots:[[5.55,6.35],[3.9,8.05]]},
    {kind:"balloon", spots:[[-4.7,-0.4],[5.55,1.2]]},
    {kind:"babyDragon", spots:[[5.55,5.1]]},
    {kind:"stormDragon", spots:[[-4.7,5.2]]},
    {kind:"dragonRider", spots:[[5.55,2.5]]},
    {kind:"dragon", spots:[[5.5,3.75]]},
    {kind:"darkImp", spots:paradeRow(14.6)},
    {kind:"hopper", spots:paradeRow(14.6).reverse()},
    {kind:"valkyrie", spots:paradeRow(16.1)},
    {kind:"witch", spots:paradeRow(16.1).reverse()},
    {kind:"bowler", spots:paradeRow(17.6)},
    {kind:"frostGolem", spots:[[-4.75,13.1]]},
    {kind:"lavaHound", spots:[[5.55,13.1]]},
    {kind:"headhunter", spots:paradeRow(17.6).reverse()},
    {kind:"apprentice", spots:paradeRow(19.1)},
    {kind:"druid", spots:paradeRow(19.1).reverse()},
    {kind:"furnace", spots:[[-4.75,14.8]]},
    {kind:"ruinWitch", spots:[[5.55,14.8]]}
  ];
  SUPER_ORDER.forEach(function(k){plan.push({kind:k,spots:[]});});
  function spotFree(px,pz,radius,needGap){
    if(Math.abs(px)>20.4||Math.abs(pz)>20.4)return false;
    if(pointBlocked(occ,px,pz,radius))return false;
    for(var i=0;i<placed.length;i++)
      if(Math.hypot(px-placed[i].x,pz-placed[i].z)<needGap+placed[i].gap)return false;
    return true;
  }
  function findSpot(spots,radius,needGap){
    var i,px,pz;
    for(i=0;i<spots.length;i++){
      px=c.x+spots[i][0];pz=c.z+spots[i][1];
      if(spotFree(px,pz,radius,needGap))return {x:px,z:pz};
    }
    /* camp moved somewhere tight: scan a spaced grid around it, front first */
    var cands=[];
    for(var dz=2.6;dz<=13.2;dz+=1.45)for(var dx=-5.4;dx<=6.8;dx+=1.35)cands.push([dx,dz]);
    for(var dz2=-4.4;dz2<=-2.6;dz2+=1.45)for(var dx2=-5.4;dx2<=6.8;dx2+=1.35)cands.push([dx2,dz2]);
    for(i=0;i<cands.length;i++){
      px=c.x+cands[i][0];pz=c.z+cands[i][1];
      if(spotFree(px,pz,radius,needGap))return {x:px,z:pz};
    }
    return null;
  }
  plan.forEach(function(entry){
    var kind=entry.kind;
    var bigKind=["golem","dragon","giant","paladin","yeti","titan","rootRider","stormDragon","dragonRider","frostGolem","lavaHound","furnace","superGiant","iceHound","superYeti","superDragon","infernoDragon"].indexOf(kind)>=0;
    var flyKind=TROOPS[kind]&&TROOPS[kind].flying;
    var n=Math.min(S.army[kind]||0,bigKind?1:flyKind||kind==="wizard"||kind==="thrower"?2:3);
    for(var i=0;i<n;i++){
      var radius=bigKind?0.8:flyKind?0.6:0.38;
      var needGap=bigKind?1.0:flyKind?0.75:0.52;
      var spot=findSpot(entry.spots,radius,needGap);
      if(!spot)continue;
      placed.push({x:spot.x,z:spot.z,gap:needGap});
      var m=campFigureMesh(kind);
      m.scale.multiplyScalar(kind==="golem"?(S.troopLv.golem>=3?1.03:0.92):
        kind==="dragon"||kind==="stormDragon"||kind==="dragonRider"?0.82:
        kind==="titan"||kind==="paladin"?0.9:1.0);
      var baseY=kind==="healer"?2.05:flyKind?1.9:0;
      if(kind==="dragon"){
        /* own perch rock beside the formation, dragon sits on it */
        var perch=new THREE.Group();perch.position.set(spot.x,0,spot.z);
        cyl(perch,0.8,1.0,0.36,0,0.18,0,0x8a76b8,9);
        cyl(perch,0.7,0.8,0.14,0,0.42,0,0xa68fd0,9);
        var pring=new THREE.Mesh(new THREE.TorusGeometry(0.74,0.05,8,26),mat(0xffc21c,0.4,0.4));
        pring.rotation.x=Math.PI/2;pring.position.y=0.5;perch.add(pring);
        crystal(perch,0.16,-0.85,0.55,0.55,0xff8fd0);
        crystal(perch,0.13,0.9,0.5,-0.4,0x19d3c5);
        mergeStatic(perch,null,{strength:0});
        worldGroup.add(perch);campProps.push(perch);
        baseY=1.12;
      }
      m.position.set(spot.x,baseY,spot.z);
      m.rotation.order="YXZ";
      /* troops face the camera corner; dragon sits in profile (head east)
         so its horizontal body, wings and tail read at a glance */
      var yaw=kind==="dragon"?1.55:0.78;
      m.rotation.y=yaw;
      m.userData.baseY=baseY;m.userData.baseYaw=yaw;m.userData.kind=kind;
      m.userData.ph=Math.random()*6;
      m.userData.perched=(kind==="dragon");
      m.userData.hover=!!flyKind&&kind!=="dragon";
      m.userData.groundR=bigKind?0.95:flyKind?0.65:0.42;
      if(m.userData.shadow)m.userData.shadow.position.y=(-baseY+0.04)/m.scale.y;
      worldGroup.add(m);campFigures.push(m);
    }
  });
  relocateVillagers(); // a newly trained troop never stands inside a villager
}

