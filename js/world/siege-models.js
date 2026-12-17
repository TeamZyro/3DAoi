/* Aoi Kingdom — Siege machine 3D models
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---- Phase 8 siege machine models (original Aoi designs) ---- */
function siegeWheels(rig,color){
  [[-0.82,0.78],[0.82,0.78],[-0.82,-0.85],[0.82,-0.85]].forEach(function(wp){
    var wheel=ccyl(rig,0.42,0.42,0.2,wp[0],0.42,wp[1],color||0x4a3220,14,0.85);
    wheel.rotation.z=Math.PI/2;
    var hub=ccyl(rig,0.16,0.16,0.24,wp[0],0.42,wp[1],0xffc21c,10,0.4);
    hub.rotation.z=Math.PI/2;
  });
}
function siegeMesh(kind){
  var g=new THREE.Group();
  var rig=new THREE.Group();rig.name="rig";g.add(rig);g.userData.rig=rig;
  if(kind==="stoneBlimp"){
    var hull=ball(rig,1.05,0,1.15,0,0x8a7ab0,0.95,0.82,1.55,0.75);
    ball(rig,0.9,0,1.32,0.25,0xa68fd0,0.9,0.72,1.35,0.7);
    [-0.9,-0.3,0.3,0.9].forEach(function(z){
      var band=ctorus(rig,0.92,0.055,0,1.15,z,0x5c4a86,Math.PI*2,0.6);
      band.scale.set(1,0.86,1);
    });
    var nose=crystal(rig,0.34,0,1.15,1.75,0x19d3c5);nose.userData.noTex=true;
    cbox(rig,0.95,0.62,1.5,0,0.18,-0.1,0x6b4a2f,0.8);
    cbox(rig,1.05,0.14,1.6,0,0.54,-0.1,0x7b4fd0,0.7);
    ball(rig,0.3,0,-0.28,0.45,0x33334d,1,1,1,0.55);
    ball(rig,0.3,0,-0.28,-0.55,0x33334d,1,1,1,0.55);
    var finL=cbox(rig,0.08,0.85,0.7,-0.55,1.5,-1.45,0xff8fd0,0.7);finL.rotation.z=0.5;
    var finR=cbox(rig,0.08,0.85,0.7,0.55,1.5,-1.45,0xff8fd0,0.7);finR.rotation.z=-0.5;
    sakuraFlower(rig,-0.75,1.7,0.7,0.95,0xffc2da,0xffd21c);
    sakuraFlower(rig,0.75,1.7,0.7,0.95,0xffc2da,0xffd21c);
    blobShadow(g,0.95);
  }else if(kind==="stoneCart"){
    cbox(rig,1.45,0.85,1.9,0,1.05,0,0x9aa4b8,0.8);
    cbox(rig,1.6,0.2,2.05,0,1.56,0,0x6e7a92,0.75);
    var face=ball(rig,0.44,0,1.0,1.05,0xd9e6ff,1,0.9,0.8,0.6);
    ball(rig,0.09,-0.18,1.12,1.38,0x241243,1,1,0.6,0.4);
    ball(rig,0.09,0.18,1.12,1.38,0x241243,1,1,0.6,0.4);
    var brow=cbox(rig,0.62,0.12,0.1,0,1.34,1.34,0x4a5a7a,0.6);brow.rotation.x=0.2;
    var hornL2=ccone(rig,0.15,0.7,-0.5,1.62,0.75,0xffd21c,8,0.35);hornL2.rotation.z=0.8;
    var hornR2=ccone(rig,0.15,0.7,0.5,1.62,0.75,0xffd21c,8,0.35);hornR2.rotation.z=-0.8;
    [[-0.62,0.7],[0.62,0.7],[-0.62,-0.7],[0.62,-0.7]].forEach(function(lp){
      var spring=ctorus(rig,0.24,0.05,lp[0],0.42,lp[1],0xff8a3c,Math.PI*2,0.45);
      spring.rotation.x=Math.PI/2;
      ccyl(rig,0.09,0.13,0.5,lp[0],0.2,lp[1],0x4a3220,9,0.7);
      ball(rig,0.19,lp[0],0.05,lp[1]+0.12,0x6e7a92,1,0.6,1.3,0.7);
    });
    var cartCry=crystal(rig,0.3,0,2.0,-0.3,0x7cc6f5);cartCry.userData.noTex=true;
    sakuraFlower(rig,0,1.78,0.95,0.9,0xffc2da,0xffd21c);
    blobShadow(g,0.9);
  }else if(kind==="skyBalloon"){
    var env=ball(rig,1.05,0,1.75,0,0xf0442e,1,1.12,1,0.65);
    ball(rig,0.88,0,1.85,0,0xff8a5c,0.92,1.05,0.92,0.6);
    [-0.55,0,0.55].forEach(function(x){
      var stripe=ctorus(rig,1.0,0.06,x,1.75,0,0xffd21c,Math.PI*2,0.5);
      stripe.rotation.y=Math.PI/2;stripe.scale.set(1,1.1,1);
    });
    var skyCry=crystal(rig,0.3,0,3.05,0,0xff4fa3);skyCry.userData.noTex=true;
    [[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5],[0.5,0.5]].forEach(function(rp){
      tubeBetween(rig,rp[0],0.95,rp[1],rp[0]*0.7,0.35,rp[1]*0.7,0.03,0x6b4a2f,0.7);
    });
    cbox(rig,1.15,0.7,1.15,0,0,0,0x8a5a33,0.8);
    cbox(rig,1.28,0.16,1.28,0,0.4,0,0xc25a1a,0.75);
    ball(rig,0.34,0,-0.62,0,0x33334d,1,1,1,0.55);
    sakuraFlower(rig,-0.8,2.3,0.55,1.0,0xffc2da,0xffd21c);
    sakuraFlower(rig,0.8,2.3,0.55,1.0,0xffffff,0xffd21c);
    blobShadow(g,0.9);
  }else if(kind==="logLauncher"){
    cbox(rig,1.5,0.3,2.3,0,0.62,0,0x6b4a2f,0.8);
    cbox(rig,1.25,0.8,1.5,0,1.15,-0.35,0x37b58a,0.75);
    cbox(rig,1.4,0.16,1.65,0,1.62,-0.35,0x0da271,0.7);
    var log=ccyl(rig,0.34,0.34,1.7,0,1.05,0.85,0x8a5a33,14,0.85);
    log.rotation.x=Math.PI/2;
    var logEnd=ccyl(rig,0.3,0.3,0.08,0,1.05,1.72,0xe8d8ae,14,0.8);
    logEnd.rotation.x=Math.PI/2;
    sakuraFlower(rig,-0.45,1.35,1.55,0.9,0xffc2da,0xffd21c);
    sakuraFlower(rig,0.45,1.35,1.55,0.9,0xffc2da,0xffd21c);
    var logCry=crystal(rig,0.26,0,2.05,-0.5,0x2ee6a8);logCry.userData.noTex=true;
    siegeWheels(rig);
    blobShadow(g,0.9);
  }else if(kind==="flameFlinger"){
    cbox(rig,1.5,0.3,2.3,0,0.62,0,0x4a3220,0.8);
    cbox(rig,1.3,0.9,1.6,0,1.2,-0.25,0x8a3a1a,0.8);
    var bowl=ccyl(rig,0.62,0.34,0.55,0,1.95,0.55,0x33334d,14,0.6);
    var flame=ball(rig,0.42,0,2.45,0.55,0xff6b1a,1,1.35,1,0.35);
    flame.material=mat(0xff6b1a,0.3,0,0xc2410c);
    var flameCore=ball(rig,0.24,0,2.5,0.55,0xffd21c,1,1.4,1,0.3);
    flameCore.material=mat(0xffd21c,0.25,0,0xe08a00);
    var arm=cbox(rig,0.18,0.18,1.7,0,1.55,0.1,0x6b4a2f,0.75);arm.rotation.x=-0.35;
    ball(rig,0.3,-0.55,1.0,0.75,0x33334d,1,1,1,0.55);
    ball(rig,0.3,0.55,1.0,0.75,0x33334d,1,1,1,0.55);
    var flameGlow=glowSprite(0xff8a3c,2.0,0.55);flameGlow.position.set(0,2.45,0.55);rig.add(flameGlow);
    siegeWheels(rig);
    blobShadow(g,0.9);
  }else if(kind==="battleDrill"){
    var body=ccyl(rig,0.62,0.72,1.9,0,0.95,-0.25,0xc25a1a,14,0.65);
    body.rotation.x=Math.PI/2;
    var drillBit=ccone(rig,0.58,1.35,0,0.95,1.35,0xffc21c,12,0.35);
    drillBit.rotation.x=Math.PI/2;
    [0.75,1.1,1.45].forEach(function(z,i){
      var ring=ctorus(rig,0.52-i*0.13,0.06,0,0.95,z,0x8a5a33,Math.PI*2,0.5);
    });
    cbox(rig,1.0,0.55,0.9,0,1.75,-0.55,0x6b4a2f,0.8);
    ball(rig,0.16,-0.25,1.85,-0.05,0x7ce8ff,1,1,0.6,0.3);
    ball(rig,0.16,0.25,1.85,-0.05,0x7ce8ff,1,1,0.6,0.3);
    var drillCry=crystal(rig,0.26,0,2.35,-0.7,0xffb35c);drillCry.userData.noTex=true;
    [[-0.78,0.35],[0.78,0.35],[-0.78,-0.85],[0.78,-0.85]].forEach(function(tp){
      var track=cbox(rig,0.34,0.5,0.95,tp[0],0.28,tp[1],0x33334d,0.8);
    });
    sakuraFlower(rig,0,1.55,0.35,0.85,0xffc2da,0xffd21c);
    blobShadow(g,0.9);
  }else if(kind==="troopLauncher"){
    cbox(rig,1.7,0.3,2.1,0,0.5,0,0x6b4a2f,0.8);
    var postL=cbox(rig,0.18,1.5,0.18,-0.62,1.25,-0.2,0x8a5a33,0.8);postL.rotation.x=0.25;
    var postR=cbox(rig,0.18,1.5,0.18,0.62,1.25,-0.2,0x8a5a33,0.8);postR.rotation.x=0.25;
    var throwArm=cbox(rig,0.22,0.22,2.3,0,1.55,0.25,0x2a7ad8,0.65);
    throwArm.rotation.x=-0.55;
    var bucket=ccyl(rig,0.48,0.34,0.4,0,2.25,1.05,0x7cc6f5,12,0.6);
    sakuraFlower(rig,0,2.55,1.05,1.0,0xffc2da,0xffd21c);
    ball(rig,0.42,0,0.85,-0.85,0x9aa4b8,1,1,1,0.75);
    var launchCry=crystal(rig,0.26,0,1.35,-0.85,0x19d3c5);launchCry.userData.noTex=true;
    cbox(rig,0.08,1.1,0.08,-0.75,1.6,-0.9,0x6b4a2f,0.8);
    cbox(rig,0.55,0.65,0.05,-0.45,1.9,-0.9,0x2a7ad8,0.7);
    siegeWheels(rig);
    blobShadow(g,0.95);
  }else if(kind==="skyShip"){
    var shipHull=ball(rig,1.0,0,0.55,0,0x8a5a33,0.95,0.62,1.7,0.8);
    cbox(rig,1.35,0.55,2.5,0,1.05,-0.1,0xc98a5c,0.8);
    cbox(rig,1.5,0.16,2.65,0,1.38,-0.1,0x2a5a8f,0.7);
    var prow=crystal(rig,0.4,0,0.85,1.85,0x19d3c5);prow.userData.noTex=true;
    var mast=ccyl(rig,0.06,0.08,2.2,0,2.4,-0.15,0x6b4a2f,8,0.75);
    var sail=cbox(rig,1.55,1.35,0.07,0,2.75,-0.15,0xffffff,0.75);
    sakuraFlower(rig,0,2.8,-0.05,1.7,0xffc2da,0xffd21c);
    var sail2=cbox(rig,1.1,0.95,0.07,0,2.35,-1.05,0xffc2da,0.75);
    var balloonTop=ball(rig,0.85,0,3.15,0.55,0x5c8aff,0.95,0.8,1.35,0.65);
    ball(rig,0.34,-0.55,0.05,0.6,0x33334d,1,1,1,0.55);
    ball(rig,0.34,0.55,0.05,0.6,0x33334d,1,1,1,0.55);
    ball(rig,0.34,0,0.0,-0.7,0x33334d,1,1,1,0.55);
    var shipGlow=glowSprite(0x7cc6f5,2.4,0.4);shipGlow.position.set(0,1.6,0);rig.add(shipGlow);
    blobShadow(g,1.0);
  }
  g.scale.setScalar(kind==="skyShip"?0.88:0.92);
  return g;
}
function healerMesh(){
  var g=personMesh({skin:0xffe3c8,hair:0xff8fb8,hairLight:0xffd6f2,eye:0x0da271,
    mouth:"open",top:0xf7f3ea,sleeve:0xffc2da,collar:0x2ee6a8,skirt:0xffffff,
    skirt2:0xffc2da,hem:0x2ee6a8,belt:0xffc21c,apron:0xd9fff2,cuff:0x2ee6a8,
    legColor:0xffe3c8,boot:0x0da271,bootCuff:0xffffff,hairStyle:"bun",scale:0.66});
  var u=g.userData,rig=u.rig;
  sakuraFlower(u.headG,0.34,0.38,0.28,1.05,0xffffff,0x2ee6a8);
  var halo=ctorus(u.headG,0.34,0.035,0,0.58,-0.02,0xffd21c,Math.PI*2,0.3);
  halo.rotation.x=Math.PI/2.25;
  ball(rig,0.1,0,1.12,0.27,0x2ee6a8,1,1,0.65,0.35);
  cbox(rig,0.07,0.28,0.05,0,0.92,0.3,0x2ee6a8,0.45);
  cbox(rig,0.2,0.07,0.05,0,0.98,0.31,0x2ee6a8,0.45);
  addTroopWings(g,rig,0xffffff,0xffc2da,0.92);
  var staff=new THREE.Group();staff.position.set(0.1,-0.62,0.12);staff.rotation.z=-0.16;u.armR.add(staff);
  ccyl(staff,0.035,0.045,1.55,0,0.28,0,0x8a5a33,9,0.7);
  var gem=crystal(staff,0.2,0,1.22,0,0x2ee6a8);gem.userData.noTex=true;
  var ring=ctorus(staff,0.27,0.035,0,1.2,0,0xffd21c,Math.PI*2,0.32);ring.rotation.x=0.35;
  sakuraFlower(staff,-0.2,1.02,0.08,0.85,0xffffff,0xffd21c);
  var glow=glowSprite(0x5cf0b8,1.35,0.55);glow.position.set(0,1.22,0);staff.add(glow);
  var pouch=ball(u.armL,0.17,-0.12,-0.72,0.12,0xff8fb8,1,1.1,0.85,0.7);
  ball(u.armL,0.07,-0.12,-0.58,0.24,0xffffff,1,1,0.6,0.5);
  return g;
}
function bomberMesh(){
  var g=personMesh({skin:0xc98a5e,hair:0x2a1a3a,hairLight:0x5c4a86,eye:0xf0442e,
    browStyle:"determined",mouth:"grin",top:0xff8a3c,sleeve:0xf0442e,collar:0xffd21c,
    pants:0x4a3220,belt:0x2a1a3a,cuff:0xffd21c,boot:0x2a1a3a,bootCuff:0xff8a5c,
    hairStyle:"cap",capColor:0xf0442e,scale:0.64});
  var u=g.userData,rig=u.rig;
  [-1,1].forEach(function(side){
    var ear=ccone(u.headG,0.11,0.42,side*0.48,0.08,-0.02,0xc98a5e,8,0.65);
    ear.rotation.z=-side*1.25;
    ball(u.headG,0.055,side*0.2,0.34,0.34,0xffd21c,1,1,0.65,0.4);
  });
  var pack=new THREE.Group();pack.position.set(0,1.02,-0.38);rig.add(pack);
  ball(pack,0.42,0,0,0,0x33334d,1,1.05,0.9,0.55);
  ccyl(pack,0.12,0.15,0.2,0,0.46,0,0x8a5a33,10,0.7);
  var fuse=ctorus(pack,0.18,0.025,0.12,0.62,0,0xffd21c,Math.PI*1.2,0.5);
  fuse.rotation.z=-0.5;
  var spark=crystal(pack,0.1,0.3,0.72,0,0xffd21c);spark.userData.noTex=true;
  ball(pack,0.13,-0.2,0.12,-0.36,0xff8fb8,1,1,0.45,0.6);
  cbox(pack,0.58,0.1,0.06,0,-0.22,-0.4,0xf0442e,0.6);
  var held=new THREE.Group();held.position.set(0.02,-0.78,0.28);u.armR.add(held);
  ball(held,0.27,0,0,0,0x33334d,1,1,1,0.55);
  ccyl(held,0.08,0.1,0.14,0,0.3,0,0x8a5a33,9,0.7);
  var heldSpark=crystal(held,0.08,0.12,0.46,0,0xffd21c);heldSpark.userData.noTex=true;
  ball(held,0.08,-0.13,0.08,0.23,0xff8a5c,1,1,0.5,0.6);
  var match=ccyl(u.armL,0.025,0.025,0.48,-0.08,-0.72,0.2,0xe8d8ae,7,0.7);
  match.rotation.z=0.5;
  ball(u.armL,0.075,-0.2,-0.52,0.2,0xff8a3c,1,1.25,1,0.45);
  return g;
}
function riderMesh(){
  var g=personMesh({skin:0xffd9b3,hair:0x19a7c8,hairLight:0x9fe8ff,eye:0x2a5ad8,
    mouth:"grin",top:0x2a7ad8,sleeve:0x19d3c5,collar:0xffd21c,pants:0x2a3a6b,
    belt:0xffc21c,cuff:0xffffff,boot:0x4a3220,bootCuff:0x7cc6f5,bootTrim:0xffd21c,
    hairStyle:"ponytail",scarf:0xff8fb8,scale:0.66});
  var u=g.userData,rig=u.rig;
  var goggles=ctorus(u.headG,0.34,0.045,0,0.28,0.28,0xffc21c,Math.PI,0.35);
  goggles.rotation.z=0;goggles.rotation.x=0.18;
  [-0.17,0.17].forEach(function(px){
    var lens=ccyl(u.headG,0.13,0.13,0.05,px,0.3,0.4,0x7ce8ff,16,0.25);
    lens.rotation.x=Math.PI/2;
  });
  sakuraFlower(u.headG,-0.36,0.3,0.28,0.8,0xffc2da,0xffd21c);
  addChestPlate(rig,0xdff4ff,0xffc21c,0x19d3c5);
  addTroopWings(g,rig,0x7cc6f5,0xd9f4ff,1.22);
  var bow=new THREE.Group();bow.position.set(0.04,-0.66,0.3);bow.rotation.x=-0.12;u.armR.add(bow);
  cbox(bow,0.13,0.16,0.72,0,0,0.12,0x6b4a2f,0.65);
  var limb=cbox(bow,0.95,0.09,0.11,0,0.05,0.42,0x2a7ad8,0.55);limb.rotation.y=0.08;
  tubeBetween(bow,-0.47,0.05,0.42,0,0.02,-0.18,0.014,0xffffff,0.6);
  tubeBetween(bow,0.47,0.05,0.42,0,0.02,-0.18,0.014,0xffffff,0.6);
  var bolt=makeArrow();bolt.position.set(0,0.1,0.18);bolt.scale.setScalar(0.82);bow.add(bolt);
  var gem=crystal(bow,0.1,0,0.2,0.42,0x19d3c5);gem.userData.noTex=true;
  var quiver=new THREE.Group();quiver.position.set(-0.24,0.98,-0.34);quiver.rotation.z=0.3;rig.add(quiver);
  ccyl(quiver,0.13,0.16,0.58,0,0,0,0x2a5a8f,12,0.7);
  [-0.06,0.06].forEach(function(off){
    var ar=makeArrow();ar.position.set(off,0.48,0);ar.rotation.x=-Math.PI/2;ar.scale.setScalar(0.68);quiver.add(ar);
  });
  return g;
}
function knightMesh(){
  var g=personMesh({skin:0xffd9b3,hair:0x4a3220,hairLight:0x6b4a2f,eye:0x5b3a20,
    browStyle:"determined",mouth:"grin",top:0x2f7fc4,sleeve:0x2f7fc4,collar:0xf0442e,
    pants:0x3a4a6b,belt:0x5b3a20,cuff:0xc8d2e4,forearm:0xc8d2e4,
    boot:0x5b3a20,bootCuff:0x9aa4b8,bootTrim:0xffc21c,hairStyle:"none",scale:0.67});
  var u=g.userData,rig=u.rig;
  /* helmet: silver dome, gold band, cheek guards, red plume crest */
  ball(u.headG,0.47,0,0.17,-0.07,0xc8d2e4,1.0,0.92,1.0,0.3);
  ball(u.headG,0.42,0,0.34,-0.12,0xeef4ff,0.94,0.6,0.94,0.28);
  ccyl(u.headG,0.465,0.475,0.1,0,0.21,-0.04,0xffc21c,20,0.32);
  cbox(u.headG,0.09,0.3,0.05,0,-0.08,0.41,0x9aa4b8,0.32);
  [-1,1].forEach(function(side){
    var cheek=extr(u.headG,[[-0.1,0.16],[0.1,0.16],[0.12,-0.2],[0,-0.3],[-0.12,-0.2]],
      0.05,0xc8d2e4,side*0.4,-0.08,0.1,0.02,0.32);
    cheek.rotation.y=side*0.5;
    ball(u.headG,0.06,side*0.34,0.2,0.3,0xffc21c,1,1,0.7,0.35);
  });
  var plume=extr(u.headG,[[-0.5,0],[-0.34,0.3],[-0.05,0.44],[0.3,0.36],[0.52,0.05],[0.3,-0.02],[-0.05,0.1],[-0.34,0.02]],
    0.09,0xf0442e,0,0.52,-0.04,0.03,0.8);
  plume.rotation.y=Math.PI/2;
  var plume2=extr(u.headG,[[-0.42,0],[-0.2,0.24],[0.12,0.3],[0.42,0.02],[0.12,0.02],[-0.2,0.04]],
    0.05,0xff8a5c,0,0.56,-0.04,0.02,0.8);
  plume2.rotation.y=Math.PI/2;
  var gem=crystal(u.headG,0.09,0,0.3,0.42,0xf0442e);gem.userData.noTex=true;
  addChestPlate(rig,0xdfe6f2,0xffc21c,0xf0442e);
  addPauldron(rig,-1,0xc8d2e4,0xffc21c);addPauldron(rig,1,0xc8d2e4,0xffc21c);
  u.cape=addCape(rig,0xc22e4d,0xffc21c,0.82,0.95);
  var shield=makeShield(0xf0442e,0xffc21c,0xffd21c,0xc22e4d);
  shield.position.set(-0.16,-0.44,0.2);shield.rotation.y=0.3;shield.rotation.x=-0.08;
  u.armL.add(shield);
  var sword=makeSword(0xeef4ff,0xffc21c,0xf0442e,1.05,0.1);
  sword.position.set(0.09,-0.6,0.06);sword.rotation.z=-0.3;sword.rotation.x=0.12;
  u.armR.add(sword);
  return g;
}
function archerMesh(){
  var g=personMesh({skin:0xffe3c8,hair:0xff5f9e,hairLight:0xffa8c8,eye:0x1f9e6e,
    mouth:"open",top:0x0e7a8f,sleeve:0x0e7a8f,collar:0xffffff,skirt:0xff8fb8,skirt2:0xff5f9e,
    hem:0xffffff,belt:0x8a5a33,apron:0xffffff,cuff:0xffc2da,legColor:0xffe3c8,
    boot:0x8a5a33,bootCuff:0xffc2da,hairStyle:"twin",scale:0.65});
  var u=g.userData,rig=u.rig;
  sakuraFlower(u.headG,0.34,0.34,0.3,1.0);
  ball(rig,0.09,0,1.16,0.24,0xffd21c,1,1,0.7,0.4); // collar brooch
  /* quiver + arrows on back */
  var quiver=new THREE.Group();quiver.position.set(-0.22,0.98,-0.32);quiver.rotation.z=0.32;rig.add(quiver);
  ccyl(quiver,0.13,0.16,0.62,0,0,0,0x8a5a33,12,0.8);
  var qrim=ctorus(quiver,0.14,0.03,0,0.31,0,0xffc21c,Math.PI*2,0.4);qrim.rotation.x=Math.PI/2;
  [-0.06,0.0,0.06].forEach(function(off,i){
    var ar=makeArrow();ar.position.set(off,0.52,0);ar.rotation.x=-Math.PI/2+0.12*(i-1);
    ar.scale.setScalar(0.72);quiver.add(ar);
  });
  var bow=makeBow();
  bow.position.set(-0.28,-0.6,0.38);bow.rotation.set(0,0.18,0.08);bow.scale.setScalar(1.18);
  u.armL.add(bow);
  var arrow=makeArrow();
  arrow.position.set(0.09,-0.6,0.14);arrow.rotation.y=0.15;
  u.armR.add(arrow);
  return g;
}
function heroMesh(){
  var g=personMesh({skin:0xffe3c8,hair:0x5a4fe0,hairLight:0x8a7bff,eye:0x6a3df0,
    brow:0x4a3a9e,mouth:"open",top:0x7b2e8f,sleeve:0xf7f3ea,collar:0xffc21c,
    skirt:0xf7f3ea,skirt2:0x9b5de5,hem:0xffc21c,belt:0xffc21c,cuff:0xffc21c,
    forearm:0xf7f3ea,legColor:0x6a4fd8,boot:0xf7f3ea,bootCuff:0xffc21c,bootTrim:0xff4fa3,
    hairStyle:"queen",scale:0.8});
  var u=g.userData,rig=u.rig;
  /* tiara with crystal + wing ornaments */
  var band=ctorus(u.headG,0.4,0.045,0,0.3,0.02,0xffc21c,Math.PI*1.15,0.3);
  band.rotation.x=Math.PI/2-0.35;band.rotation.z=Math.PI*0.92;
  [-0.24,0,0.24].forEach(function(px,i){
    var spike=ccone(u.headG,0.065,i===1?0.3:0.21,px,0.52-Math.abs(px)*0.35,0.3,0xffd21c,8,0.3);
    spike.rotation.x=-0.25;spike.rotation.z=-px*0.7;
  });
  var crownGem=crystal(u.headG,0.12,0,0.48,0.36,0xff4fa3);crownGem.userData.noTex=true;
  [-1,1].forEach(function(side){
    var wing=extr(u.headG,[[0,0],[0.34,0.16],[0.42,0.02],[0.2,-0.05],[0.3,-0.16],[0.05,-0.12]],
      0.04,0xf7f3ea,side*0.4,0.3,0.05,0.02,0.5);
    wing.scale.x=side;wing.rotation.y=side*0.35;
    ball(u.headG,0.055,side*0.4,0.3,0.12,0xffc21c,1,1,0.7,0.35);
  });
  sakuraFlower(u.headG,-0.36,0.16,0.28,0.85,0xffc2da,0xffd21c);
  addChestPlate(rig,0xf7f3ea,0xffc21c,0xff4fa3);
  addPauldron(rig,-1,0xf7f3ea,0xffc21c);addPauldron(rig,1,0xf7f3ea,0xffc21c);
  /* skirt armour plates over the dress */
  [-0.72,-0.36,0,0.36,0.72].forEach(function(a){
    var plate=extr(rig,[[-0.14,0],[0.14,0],[0.11,-0.36],[0,-0.48],[-0.11,-0.36]],
      0.05,0xf7f3ea,Math.sin(a)*0.43,0.8,Math.cos(a)*0.43,0.025,0.45);
    plate.rotation.y=a;plate.rotation.x=0.32;
    ball(rig,0.04,Math.sin(a)*0.5,0.44,Math.cos(a)*0.5,0xffc21c,1,1,0.7,0.35);
  });
  u.cape=addCape(rig,0x5b32b8,0xffc21c,1.02,1.08);
  var shield=makeShield(0x7b2e8f,0xffc21c,0xffd21c,0x9b5de5);
  shield.position.set(-0.17,-0.44,0.22);shield.rotation.y=0.3;shield.rotation.x=-0.08;
  shield.scale.setScalar(1.12);
  u.armL.add(shield);
  var sword=makeSword(0xffe9f5,0xffc21c,0xff4fa3,1.35,0.13,0xff8fd0);
  sword.position.set(0.09,-0.6,0.06);sword.rotation.z=-0.34;sword.rotation.x=0.12;
  var sGlow=glowSprite(0xff8fd0,1.6,0.5);sGlow.position.set(0,0.85,0);sword.add(sGlow);
  u.armR.add(sword);
  return g;
}
function golemMesh(){
  var g=new THREE.Group();blobShadow(g,1.02);
  var rig=new THREE.Group();rig.name="rig";g.add(rig);
  function rock(parent,r,x,y,z,color,sx,sy,sz){
    var m=new THREE.Mesh(cachedGeo("dodec",function(){return new THREE.DodecahedronGeometry(1);}),
      mat(color,0.92));
    m.position.set(x,y,z);m.scale.set(r*(sx||1),r*(sy||1),r*(sz||1));
    m.rotation.set(x*1.7,y*2.3,z*1.3);
    m.castShadow=false;m.receiveShadow=false;m.userData.noTex=true;parent.add(m);return m;
  }
  function leg(side){
    var pivot=new THREE.Group();pivot.position.set(side*0.4,0.66,0);rig.add(pivot);
    rock(pivot,0.36,0,-0.3,0,0x5c4a86,1,1.15,1);
    cbox(pivot,0.54,0.22,0.72,0,-0.58,0.12,0x4a3a6b,0.9);
    [-0.16,0,0.16].forEach(function(tx){ball(pivot,0.09,tx,-0.62,0.46,0x8a7ab0,1,0.8,1,0.9);});
    return pivot;
  }
  var legL=leg(-1),legR=leg(1);legL.name="legL";legR.name="legR";
  rock(rig,0.92,0,1.42,0,0x7a6a9e,1.14,1.16,0.98);
  rock(rig,0.64,0,1.2,0.44,0x9a86b8,1,1.05,0.72);
  rock(rig,0.5,0,1.86,0.3,0x8a7ab0,1.25,0.72,0.8);
  [-0.5,-0.17,0.17,0.5].forEach(function(px){ // stone skirt plates
    var plate=cbox(rig,0.34,0.44,0.14,px,0.72,0.52-Math.abs(px)*0.35,0x6e5a92,0.9);
    plate.rotation.x=0.22;plate.rotation.y=-px*0.5;
  });
  var core=crystal(rig,0.32,0,1.52,0.86,0x19d3c5);core.userData.noTex=true;
  var coreGlow=glowSprite(0x19d3c5,1.9,0.55);coreGlow.position.set(0,1.52,0.95);rig.add(coreGlow);
  var coreRing=ctorus(rig,0.4,0.05,0,1.52,0.82,0xffc21c,Math.PI*2,0.35);
  /* glowing cracks */
  [[-0.45,1.75,0.62,0.5],[0.5,1.15,0.66,-0.6],[-0.62,1.05,0.5,0.9],[0.34,1.92,0.58,0.3]].forEach(function(cr){
    var crack=cbox(rig,0.045,0.42,0.04,cr[0],cr[1],cr[2],0x19f0e0,0.4,0x19d3c5);
    crack.rotation.z=cr[3];
  });
  var headG=new THREE.Group();headG.position.set(0,2.52,0.05);headG.name="headG";rig.add(headG);
  rock(headG,0.47,0,0,0,0x8a7ab0,1.06,0.96,0.96);
  cbox(headG,0.66,0.17,0.22,0,0.17,0.36,0x5c4a86,0.9);
  cbox(headG,0.46,0.19,0.2,0,-0.3,0.34,0x6e5a92,0.9);
  [-1,1].forEach(function(side){
    ballB(headG,0.095,side*0.18,0.02,0.42,0x19f0e0,1,1.15,0.5);
    ballB(headG,0.035,side*0.18-0.03,0.06,0.48,0xffffff,1,1,0.5);
    var brow=cbox(headG,0.24,0.07,0.08,side*0.18,0.2,0.44,0x4a3a6b,0.9);
    brow.rotation.z=-side*0.3;
    var tusk=ccone(headG,0.055,0.2,side*0.16,-0.18,0.42,0xf7f3ea,7,0.6);
  });
  cbox(headG,0.3,0.05,0.04,0,-0.24,0.45,0x19f0e0,0.4,0x19d3c5);
  var eyeGlow=glowSprite(0x19f0e0,0.95,0.5);eyeGlow.position.set(0,0.02,0.5);headG.add(eyeGlow);
  [[-0.26,0.42,0x9b5de5,0.2],[0,0.52,0xff4fa3,0.27],[0.26,0.42,0x19d3c5,0.2]].forEach(function(cp){
    var c=crystal(headG,cp[3],cp[0],cp[1],-0.08,cp[2]);c.userData.noTex=true;
  });
  ball(rig,0.3,-0.88,2.34,0.3,0x37b58a,1,0.45,1,0.95);
  ball(rig,0.22,0.42,2.9,-0.2,0x37b58a,1,0.45,1,0.95);
  sakuraFlower(rig,-0.88,2.48,0.38,0.8);
  function arm(side){
    rock(rig,0.46,side*1.04,2.02,0,0x8a7ab0,1,0.95,1);
    var sc=crystal(rig,0.25,side*1.08,2.56,-0.08,side<0?0x9b5de5:0xff4fa3);sc.userData.noTex=true;
    var pivot=new THREE.Group();pivot.position.set(side*1.1,1.94,0);rig.add(pivot);
    rock(pivot,0.4,side*0.06,-0.52,0,0x6e5a92,0.88,1.5,0.88);
    var crack=cbox(pivot,0.04,0.4,0.04,side*0.2,-0.55,0.3,0x19f0e0,0.4,0x19d3c5);
    crack.rotation.z=side*0.4;
    rock(pivot,0.42,side*0.08,-1.3,0.06,0x5c4a86,1.08,0.92,1.08);
    [-0.2,0,0.2].forEach(function(fx){
      ball(pivot,0.13,side*0.08+fx,-1.52,0.3,0x8a7ab0,1,0.9,1,0.9);
    });
    var knuckle=crystal(pivot,0.13,side*0.08,-1.28,0.44,0x19d3c5);knuckle.userData.noTex=true;
    return pivot;
  }
  var armL=arm(-1),armR=arm(1);armL.name="armL";armR.name="armR";
  [[0,2.18,-0.7,0.38,0x9b5de5],[-0.52,1.82,-0.64,0.27,0xff4fa3],[0.52,1.82,-0.64,0.27,0x19d3c5],
   [0,1.3,-0.82,0.24,0xffc21c]].forEach(function(bc){
    var c=crystal(rig,bc[3],bc[0],bc[1],bc[2],bc[4]);c.userData.noTex=true;
  });
  g.userData={legL:legL,legR:legR,armL:armL,armR:armR,rig:rig,headG:headG,hairBack:null,cape:null};
  g.scale.setScalar(0.6);
  return g;
}
function dragonMesh(pal,scaleMul){
  var g=new THREE.Group();
  var shadow=blobShadow(g,1.25);shadow.position.y=-2.55;
  var rig=new THREE.Group();rig.name="rig";g.add(rig);
  pal=pal||{};var pink=pal.main||0xff7ac0,deep=pal.deep||0xe02b8f,light=pal.light||0xffc2da,cream=pal.cream||0xfff0f6;
  var body=caps(rig,0.58,0.78,0,0,0,pink,0.58);body.rotation.x=Math.PI/2;body.scale.set(0.96,1.05,0.94);
  ball(rig,0.52,0,0.08,0.52,pink,0.95,0.92,0.9,0.58);
  var belly=caps(rig,0.46,0.66,0,-0.26,0.1,cream,0.66);belly.rotation.x=Math.PI/2;belly.scale.set(0.84,1,0.78);
  [0.58,0.28,-0.02,-0.32].forEach(function(pz){
    var plate=ctorus(rig,0.42,0.035,0,-0.24,pz,0xf2b8d4,Math.PI,0.7);
    plate.rotation.z=Math.PI;plate.scale.set(0.86,1,1);
  });
  var neck=caps(rig,0.35,0.46,0,0.3,0.88,pink,0.58);neck.rotation.x=1.05;
  var throat=caps(rig,0.26,0.4,0,0.2,1.04,cream,0.66);throat.rotation.x=1.05;throat.scale.set(0.85,1,0.8);
  /* head */
  var headG=new THREE.Group();headG.position.set(0,0.6,1.42);headG.name="headG";rig.add(headG);
  ball(headG,0.5,0,0,0,pink,0.98,0.92,0.95,0.58);
  ball(headG,0.34,-0.3,-0.18,0.22,light,0.8,0.75,0.9,0.62);
  ball(headG,0.34,0.3,-0.18,0.22,light,0.8,0.75,0.9,0.62);
  ball(headG,0.35,0,-0.16,0.4,0xffa8c8,1.08,0.72,1.05,0.6); // snout
  ball(headG,0.2,0,0.02,0.52,light,1,0.7,0.9,0.62);
  [-1,1].forEach(function(side){
    ballB(headG,0.055,side*0.13,-0.05,0.74,0x7a1a4d,1,0.8,0.6); // nostril
    ballB(headG,0.115,side*0.28,0.16,0.4,0x0e8f9e,0.88,1.3,0.45); // iris
    ballB(headG,0.06,side*0.28,0.15,0.445,0x14202e,0.85,1.25,0.4);
    ballB(headG,0.038,side*0.28-0.04,0.24,0.475,0xffffff,1,1,0.5);
    ballB(headG,0.02,side*0.28+0.04,0.06,0.47,0xffffff,1,1,0.5);
    var lash=ctorus(headG,0.12,0.024,side*0.28,0.2,0.43,0x5c1a44,Math.PI*0.95,0.6);
    lash.rotation.z=Math.PI*0.02;lash.scale.set(0.92,1.3,1);
    ball(headG,0.13,side*0.3,0.36,0.34,deep,1.25,0.5,0.8,0.6); // brow ridge
    ballB(headG,0.09,side*0.42,-0.14,0.34,0xff9eb8,1.3,0.55,0.3,0.65); // blush
    var horn=ccone(headG,0.12,0.55,side*0.3,0.52,-0.1,0xffd21c,9,0.35);
    horn.rotation.x=-0.55;horn.rotation.z=-side*0.3;
    var hornTip=ccone(headG,0.07,0.34,side*0.42,0.72,-0.3,0xffe97a,8,0.35);
    hornTip.rotation.x=-0.95;hornTip.rotation.z=-side*0.45;
    var ear=extr(headG,[[0,0.1],[0.42,0.34],[0.36,0.02],[0.48,-0.22],[0.14,-0.2],[0,-0.3]],
      0.045,light,side*0.44,0.08,-0.08,0.02,0.65);
    ear.scale.x=side;ear.rotation.y=side*0.45;ear.rotation.z=side*0.15;
    var earIn=extr(headG,[[0,0.05],[0.3,0.22],[0.26,0],[0.34,-0.14],[0.1,-0.13],[0,-0.2]],
      0.03,cream,side*0.46,0.08,-0.02,0.015,0.65);
    earIn.scale.x=side;earIn.rotation.y=side*0.45;
    var fang=ccone(headG,0.05,0.18,side*0.2,-0.38,0.58,0xffffff,7,0.45);
    fang.rotation.x=Math.PI;
    var cheekSpike=ccone(headG,0.07,0.24,side*0.5,-0.22,0.05,light,7,0.62);
    cheekSpike.rotation.z=side*1.25;
  });
  var smile=ctorus(headG,0.16,0.028,0,-0.2,0.6,0xa34a6e,Math.PI*0.8,0.6);
  smile.rotation.z=Math.PI*1.1;
  ball(headG,0.09,0,-0.38,0.6,0xff8fa8,1.15,0.55,0.7,0.6); // tongue
  var foreGem=crystal(headG,0.13,0,0.42,0.36,0xff4fa3);foreGem.userData.noTex=true;
  sakuraFlower(headG,-0.34,0.42,0.26,0.95);
  /* petal spikes down the spine */
  [[0.56,0.55,0.28],[0.62,0.18,0.34],[0.6,-0.2,0.3],[0.52,-0.55,0.24]].forEach(function(sp){
    var spike=extr(rig,[[-0.13,0],[0.13,0],[0.06,sp[2]*0.75],[0,sp[2]],[-0.06,sp[2]*0.75]],
      0.08,light,0,sp[0],sp[1],0.025,0.6,0xff8fd0);
    spike.rotation.y=Math.PI/2;spike.rotation.x=-0.22;
  });
  /* layered membrane wings with finger bones */
  function wing(side){
    var w=new THREE.Group();w.position.set(side*0.44,0.42,0.2);rig.add(w);
    /* membrane built in XY, then laid flat: chord sweeps back (-Z),
       span spreads sideways (+/-X). Flap = pivot rotation.z. */
    var flat=new THREE.Group();flat.rotation.x=-1.22;w.add(flat);
    var pts=[[0,0.12],[0.72,0.62],[1.42,0.86],[1.98,0.72],[1.66,0.14],[1.34,0.36],
             [1.02,-0.1],[0.68,0.1],[0.34,-0.3],[0,-0.22]]
      .map(function(p){return [p[0]*side,p[1]];});
    var mem=extr(flat,pts,0.05,0xff8fb8,0,0,-0.03,0.02,0.62);
    var inner=extr(flat,pts,0.04,light,0,0.02,0.035,0.015,0.62);
    inner.scale.set(0.84,0.82,1);
    tubeBetween(flat,0,0.1,0.05,side*0.72,0.62,0.05,0.08,deep,0.58);
    tubeBetween(flat,side*0.72,0.62,0.05,side*1.98,0.72,0.05,0.055,deep,0.58);
    [[1.66,0.14],[1.02,-0.1],[0.34,-0.3]].forEach(function(fp){
      tubeBetween(flat,side*0.72,0.6,0.055,side*fp[0],fp[1],0.055,0.035,deep,0.6);
    });
    ball(flat,0.13,side*0.72,0.62,0.06,pink,1,1,1,0.58);
    var claw=ccone(flat,0.06,0.24,side*0.8,0.78,0.09,0xffd21c,7,0.35);
    claw.rotation.z=-side*0.5;
    sakuraFlower(flat,side*1.5,0.42,0.1,0.7);
    return w;
  }
  var wingL=wing(-1),wingR=wing(1);wingL.name="wingL";wingR.name="wingR";
  /* little legs with claws */
  [[-0.42,0.52],[0.42,0.52],[-0.48,-0.52],[0.48,-0.52]].forEach(function(lp){
    var leg=caps(rig,0.17,0.3,lp[0],-0.52,lp[1],deep,0.6);leg.rotation.x=0.35;
    ball(rig,0.19,lp[0],-0.78,lp[1]+0.12,pink,1,0.78,1.15,0.58);
    [-0.1,0,0.1].forEach(function(tx){
      var claw=ccone(rig,0.04,0.15,lp[0]+tx,-0.82,lp[1]+0.32,0xffffff,6,0.45);
      claw.rotation.x=Math.PI/2.3;
    });
  });
  /* long tail with sakura flower tip */
  var tail=new THREE.Group();tail.position.set(0,0.04,-0.82);tail.name="tail";rig.add(tail);
  [[0,0,-0.28,0.35],[0,0.02,-0.72,0.28],[0,0.06,-1.12,0.21],[0,0.12,-1.46,0.15]].forEach(function(seg){
    ball(tail,seg[3],seg[0],seg[1],seg[2],pink,0.92,0.88,1.25,0.58);
    ball(tail,seg[3]*0.72,seg[0],seg[1]-seg[3]*0.55,seg[2],cream,0.8,0.6,1.1,0.66);
  });
  [[0.3,-0.5],[0.34,-0.95],[0.4,-1.32]].forEach(function(sp){
    var spike=ccone(tail,0.09,0.26,0,sp[0],sp[1],light,7,0.6,0xff8fd0);
    spike.rotation.x=-0.4;
  });
  var tipFlower=sakuraFlower(tail,0,0.28,-1.72,1.7,0xffa8c8,0xffd21c);
  var tipGem=crystal(tail,0.14,0,0.28,-1.82,0xff4fa3);tipGem.userData.noTex=true;
  g.userData={rig:rig,wingL:wingL,wingR:wingR,tail:tail,headG:headG,
    legL:null,legR:null,armL:null,armR:null,hairBack:null,cape:null};
  g.scale.setScalar(0.74*(scaleMul||1));
  return g;
}
