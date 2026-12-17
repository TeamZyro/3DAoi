/* Aoi Kingdom — Decoration / skin / event-troop 3D models
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---- Phase 9 models: hero skin overlay, event troop overlay, decorations ---- */
function applyHeroSkin(g,kind){
  var skin=HERO_SKINS[equippedSkin(kind)];
  if(!skin||skin.classic)return g;
  var ring=ctorus(g,0.85,0.06,0,0.12,0,skin.ring,Math.PI*2,0.35,skin.ring);
  ring.rotation.x=Math.PI/2;
  var cape=extr(g,[[-0.42,1.55],[0.42,1.55],[0.55,0.25],[0,0.45],[-0.55,0.25]],
    0.05,skin.cape,0,0,-0.42,0.02,0.8);
  cape.rotation.x=0.12;
  crystal(g,0.2,0,2.62,0,skin.gem);
  crystal(g,0.13,-0.34,2.42,0,skin.ring);
  crystal(g,0.13,0.34,2.42,0,skin.ring);
  sph(g,0.17,-0.62,1.62,0,skin.cape,0.8);
  sph(g,0.17,0.62,1.62,0,skin.cape,0.8);
  var glow=glowSprite(skin.ring,2.4,0.45);glow.position.set(0,1.4,0);g.add(glow);
  return g;
}
function applyEventTroopArt(g,kind){
  if(kind==="snowGolem"){
    sph(g,0.42,0,2.15,0,0xffffff,0.8);
    sph(g,0.3,0,2.55,0,0xeaffff,0.85);
    cone(g,0.16,0.5,0.3,2.95,0,0x7ce8ff,7);
    crystal(g,0.2,0,1.5,0.55,0x7ce8ff);
    var ring1=ctorus(g,0.8,0.05,0,0.1,0,0x7ce8ff,Math.PI*2,0.4,0x2a9db8);ring1.rotation.x=Math.PI/2;
  }else if(kind==="pumpkinImp"){
    sph(g,0.44,0,2.2,0,0xff8a3c,0.9);
    cyl(g,0.07,0.09,0.3,0,2.68,0,0x2fa67e,7);
    sph(g,0.09,-0.16,2.28,0.38,0x4a2c00,1);sph(g,0.09,0.16,2.28,0.38,0x4a2c00,1);
    box(g,0.4,0.1,0.06,0,2.02,0.4,0x4a2c00);
  }else if(kind==="birthdayKnight"){
    cyl(g,0.34,0.38,0.3,0,2.42,0,0xff8fd0,14);
    cyl(g,0.26,0.3,0.26,0,2.68,0,0xfff3e0,14);
    sph(g,0.1,0,2.92,0,0xf0442e,1);
    crystal(g,0.14,-0.45,1.7,0.3,0xffd21c);crystal(g,0.14,0.45,1.7,0.3,0x19d3c5);
    var ring2=ctorus(g,0.78,0.05,0,0.1,0,0xff4fa3,Math.PI*2,0.4,0xc2187a);ring2.rotation.x=Math.PI/2;
  }else if(kind==="royalGhost"){
    var cape2=extr(g,[[-0.45,1.9],[0.45,1.9],[0.6,0.3],[0.3,0.55],[0,0.3],[-0.3,0.55],[-0.6,0.3]],
      0.05,0xe8e2ff,0,0,-0.4,0.02,0.6);
    cape2.rotation.x=0.1;
    ccyl(g,0.3,0.34,0.18,0,2.48,0,0xffd21c,14,0.3);
    crystal(g,0.16,0,2.78,0,0xb07fe8);
    var glow2=glowSprite(0xd9c6ff,2.6,0.55);glow2.position.set(0,1.5,0);g.add(glow2);
  }else if(kind==="partyWizard"){
    cone(g,0.34,0.85,0,2.75,0,0xff4fa3,12);
    sph(g,0.12,0,3.22,0,0xffd21c,1);
    crystal(g,0.15,-0.5,1.9,0.2,0x19d3c5);crystal(g,0.15,0.5,1.9,0.2,0xff8a3c);
    sph(g,0.13,-0.62,2.3,0,0xffd21c,1);sph(g,0.13,0.62,2.3,0,0x7ce8ff,1);
  }else if(kind==="iceArcher"){
    crystal(g,0.24,0,2.72,0,0x7ce8ff);
    crystal(g,0.15,-0.36,2.45,0,0xbdf3ff);crystal(g,0.15,0.36,2.45,0,0xbdf3ff);
    var ring3=ctorus(g,0.76,0.05,0,0.1,0,0x7ce8ff,Math.PI*2,0.4,0x2a9db8);ring3.rotation.x=Math.PI/2;
    var glow3=glowSprite(0x7ce8ff,2.1,0.45);glow3.position.set(0,1.5,0);g.add(glow3);
  }
  return g;
}
function buildDecoArt(g,b){
  var art=TYPES[b.type].decoArt;
  contactShadow(g,TYPES[b.type].w*0.92,TYPES[b.type].h*0.92);
  if(art==="arch"){
    cyl(g,0.09,0.12,1.7,-0.8,0.85,0,0x8a5a33,8);cyl(g,0.09,0.12,1.7,0.8,0.85,0,0x8a5a33,8);
    var beam=cyl(g,0.08,0.08,2.0,0,1.78,0,0x7a2e4d,8);beam.rotation.z=Math.PI/2;
    sph(g,0.42,-0.8,1.95,0,0xffa8c8,0.8);sph(g,0.42,0.8,1.95,0,0xff8fb8,0.8);
    sph(g,0.36,0,2.15,0,0xffc2da,0.8);
    crystal(g,0.16,0,1.45,0,0xff4fa3);
  }else if(art==="cluster"){
    crystal(g,0.5,0,0.75,0,0x9b5de5);crystal(g,0.34,-0.42,0.5,0.25,0x19d3c5);
    crystal(g,0.3,0.44,0.45,-0.2,0xff8fd0);crystal(g,0.2,0.25,0.32,0.42,0xffd21c);
    cyl(g,0.55,0.66,0.18,0,0.09,0,0x6e5488,12);
    var gl=glowSprite(0xb07fe8,2.2,0.45);gl.position.set(0,0.9,0);g.add(gl);
  }else if(art==="gate"){
    cyl(g,0.14,0.18,2.3,-0.85,1.15,0,0x4a3a6b,9);cyl(g,0.14,0.18,2.3,0.85,1.15,0,0x4a3a6b,9);
    var top=cyl(g,0.11,0.11,2.3,0,2.42,0,0x2a3a9e,9);top.rotation.z=Math.PI/2;
    var top2=cyl(g,0.08,0.08,1.9,0,2.05,0,0x5c8aff,8);top2.rotation.z=Math.PI/2;
    sph(g,0.34,0,2.85,0,0xf7f3ea,0.92);
    crystal(g,0.18,0,1.6,0,0x7ce8ff);
    var gl2=glowSprite(0xbfd9ff,2.6,0.5);gl2.position.set(0,2.4,0);g.add(gl2);
  }else if(art==="bench"){
    box(g,1.15,0.12,0.42,0,0.48,0,0xb08968);
    box(g,1.15,0.42,0.1,0,0.82,-0.2,0xa8845c);
    box(g,0.12,0.48,0.4,-0.48,0.24,0,0x6b4a2f);box(g,0.12,0.48,0.4,0.48,0.24,0,0x6b4a2f);
    sph(g,0.22,-0.62,0.3,0.25,0xffa8c8,0.75);sph(g,0.2,0.62,0.28,0.25,0xff8fb8,0.75);
  }else if(art==="well"){
    cyl(g,0.78,0.9,0.75,0,0.38,0,0x9a86b8,14);
    cyl(g,0.66,0.66,0.12,0,0.78,0,0x7cc6f5,14);
    cyl(g,0.08,0.1,1.6,-0.78,1.1,0,0x6b4a2f,8);cyl(g,0.08,0.1,1.6,0.78,1.1,0,0x6b4a2f,8);
    cone(g,1.05,0.62,0,2.15,0,0x7a2e4d,4);
    cyl(g,0.2,0.24,0.34,0,1.25,0,0xb08968,10);
    crystal(g,0.15,0,2.62,0,0x19d3c5);
  }else if(art==="trophy"){
    cyl(g,0.42,0.52,0.3,0,0.15,0,0x8a76b8,10);
    cyl(g,0.14,0.2,0.5,0,0.55,0,0xd9a441,10);
    sph(g,0.44,0,1.25,0,0xffc21c,1.05);
    var h1=ctorus(g,0.24,0.05,-0.48,1.3,0,0xffc21c,Math.PI,0.35);h1.rotation.z=Math.PI/2;
    var h2=ctorus(g,0.24,0.05,0.48,1.3,0,0xffc21c,Math.PI,0.35);h2.rotation.z=-Math.PI/2;
    crystal(g,0.17,0,1.3,0.42,0xff4fa3);
  }else if(art==="mushroom"){
    cyl(g,0.55,0.64,0.12,0,0.06,0,0x2f9e5e,14);
    [[0,0,0.42],[-0.38,0.28,0.3],[0.4,0.22,0.26],[0.2,-0.38,0.22]].forEach(function(m){
      cyl(g,m[2]*0.45,m[2]*0.55,m[2]*1.15,m[0],m[2]*0.58,m[1],0xfff3e0,9);
      sph(g,m[2],m[0],m[2]*1.32,m[1],0xf0442e,0.62);
      sph(g,m[2]*0.24,m[0]+m[2]*0.4,m[2]*1.52,m[1]+m[2]*0.3,0xffffff,0.7);
    });
  }else if(art==="snowpine"){
    cyl(g,0.11,0.16,0.7,0,0.35,0,0x6b4a2f,8);
    cone(g,0.62,1.05,0,1.05,0,0x1e6e5e,10);
    cone(g,0.48,0.9,0,1.65,0,0x2a8a72,10);
    cone(g,0.33,0.75,0,2.2,0,0x37b58a,10);
    sph(g,0.4,0,1.35,0,0xffffff,0.4);sph(g,0.28,0,1.95,0,0xffffff,0.4);
    sph(g,0.09,0.3,1.2,0.35,0xf0442e,1);sph(g,0.09,-0.32,1.7,0.25,0xffd21c,1);
    crystal(g,0.14,0,2.72,0,0x7ce8ff);
  }else if(art==="pumpkin"){
    cyl(g,0.56,0.64,0.12,0,0.06,0,0x6b4a2f,14);
    [[0,0,0.4],[-0.42,0.3,0.28],[0.44,0.26,0.24]].forEach(function(p){
      sph(g,p[2],p[0],p[2]*0.85,p[1],0xff8a3c,0.88);
      cyl(g,0.05,0.07,0.2,p[0],p[2]*1.72,p[1],0x2fa67e,7);
    });
    sph(g,0.07,-0.14,0.42,0.36,0x4a2c00,1);sph(g,0.07,0.14,0.42,0.36,0x4a2c00,1);
    box(g,0.34,0.08,0.05,0,0.24,0.38,0x4a2c00);
  }else if(art==="cake"){
    cyl(g,0.62,0.7,0.16,0,0.08,0,0xd9c6ff,16);
    cyl(g,0.52,0.56,0.42,0,0.37,0,0xff8fd0,16);
    cyl(g,0.4,0.44,0.36,0,0.76,0,0xfff3e0,16);
    cyl(g,0.28,0.32,0.3,0,1.09,0,0xffc2da,16);
    [[-0.18,0],[0.18,0],[0,0.18]].forEach(function(c){
      cyl(g,0.035,0.035,0.3,c[0],1.38,c[1],0x7cc6f5,7);
      b.flame=cone(g,0.06,0.18,c[0],1.62,c[1],0xffd21c,7);
    });
    sph(g,0.09,0,1.3,0,0xf0442e,1);
  }else if(art==="bridge"){
    box(g,1.9,0.16,0.8,0,0.55,0,0xb08968);
    box(g,1.9,0.1,0.1,0,0.95,0.38,0x8a5a33);box(g,1.9,0.1,0.1,0,0.95,-0.38,0x8a5a33);
    [-0.85,-0.3,0.3,0.85].forEach(function(x){
      box(g,0.1,0.55,0.1,x,0.72,0.38,0x6b4a2f);box(g,0.1,0.55,0.1,x,0.72,-0.38,0x6b4a2f);
    });
    cyl(g,0.85,0.95,0.14,0,0.07,0,0x7cc6f5,16);
    sph(g,0.16,-0.7,0.32,0.5,0xffa8c8,0.75);sph(g,0.16,0.7,0.32,-0.5,0xff8fb8,0.75);
  }else if(art==="dragonStatue"){
    cyl(g,0.72,0.85,0.32,0,0.16,0,0x8a76b8,12);
    sph(g,0.52,0,0.95,0,0x9a86b8,1.1);
    sph(g,0.36,0,1.72,0.12,0xbcaee4,0.95);
    cone(g,0.13,0.42,-0.24,2.12,0,0x8a76b8,7);cone(g,0.13,0.42,0.24,2.12,0,0x8a76b8,7);
    sph(g,0.06,-0.13,1.78,0.44,0xff4fa3,1);sph(g,0.06,0.13,1.78,0.44,0xff4fa3,1);
    extr(g,[[-0.3,1.5],[-1.15,2.05],[-0.95,1.35],[-1.2,1.15],[-0.45,1.05]],0.06,0xff8fb8,0,0,-0.25,0.02,0.8);
    extr(g,[[0.3,1.5],[1.15,2.05],[0.95,1.35],[1.2,1.15],[0.45,1.05]],0.06,0xff8fb8,0,0,-0.25,0.02,0.8);
    crystal(g,0.2,0,1.05,0.5,0xff4fa3);
  }else if(art==="koi"){
    cyl(g,0.95,1.05,0.3,0,0.15,0,0x8a76b8,18);
    cyl(g,0.84,0.9,0.16,0,0.34,0,0x3a9ad8,18);
    sph(g,0.2,-0.35,0.46,0.2,0xff8a3c,0.45);sph(g,0.17,0.4,0.46,-0.25,0xffffff,0.45);
    sph(g,0.15,0.15,0.46,0.45,0xf0442e,0.45);
    sph(g,0.24,-0.55,0.48,-0.4,0x37b58a,0.3);sph(g,0.2,0.62,0.48,0.4,0x2fa67e,0.3);
    sph(g,0.13,-0.55,0.6,-0.4,0xffa8c8,0.8);
    crystal(g,0.18,0.75,0.75,-0.65,0x19d3c5);
  }else if(art==="windmill"){
    cyl(g,0.42,0.62,1.9,0,0.95,0,0xf0dcc0,12);
    cone(g,0.62,0.7,0,2.25,0,0x7a2e4d,12);
    box(g,0.34,0.55,0.1,0,0.42,0.55,0x6b4a2f);
    var blades=new THREE.Group();blades.position.set(0,1.95,0.62);g.add(blades);
    for(var i=0;i<4;i++){
      var bl=box(blades,0.3,0.95,0.05,0,0.62,0,i%2?0xffc2da:0xffffff);
      var holder=new THREE.Group();holder.rotation.z=i*Math.PI/2;
      blades.remove(bl);holder.add(bl);blades.add(holder);
    }
    sph(blades,0.14,0,0,0.06,0xffc21c,1);
    b.spin=blades;
    sph(g,0.2,-0.62,0.28,0.45,0xffa8c8,0.75);sph(g,0.18,0.62,0.26,0.45,0xfff3b0,0.75);
  }else if(art==="observatory"){
    cyl(g,0.62,0.78,1.15,0,0.58,0,0x5c4a86,14);
    sph(g,0.66,0,1.35,0,0x9a86b8,0.78);
    var scope=cyl(g,0.13,0.17,1.15,0.35,1.95,0,0xd9a441,10);scope.rotation.z=-0.7;
    crystal(g,0.2,0,2.25,0,0x7ce8ff);
    sph(g,0.08,-0.5,1.7,0.4,0xffe97a,1);sph(g,0.07,0.55,1.55,-0.35,0xffffff,1);
    box(g,0.36,0.6,0.1,0,0.36,0.68,0x2a1040);
  }
  return g;
}

