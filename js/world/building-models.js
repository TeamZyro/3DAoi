/* Aoi Kingdom — Building 3D models, painted shading, draw-call batching
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- building models ---------- */
var ACCENT=[0x19d3c5,0xffc21c,0xff4fa3,0x9b5de5,0xff6b35];
function flagPole(g,x,y,z,color,b){
  cyl(g,0.035,0.035,1.1,x,y+0.55,z,0x6b4a2f,6);
  sph(g,0.07,x,y+1.14,z,0xffc21c,1);
  var f=new THREE.Group();f.position.set(x,y+0.94,z);g.add(f);
  var pennant=extr(f,[[0,0.17],[0.66,0.02],[0.5,-0.06],[0.66,-0.17],[0,-0.17]],
    0.035,color,0,0,0,0.015,0.8);
  ball(f,0.055,0.2,0,0.04,0xffffff,1,1,0.6,0.7);
  mergeStatic(f,null,{strength:0});
  if(b)b.flag=f;
  return f;
}
function chimney(g,x,y,z,b){
  box(g,0.36,0.9,0.36,x,y,z,0x9a86b8);
  box(g,0.5,0.15,0.5,x,y+0.5,z,0x7a5fa8);
  box(g,0.3,0.1,0.3,x,y+0.58,z,0x4a3a6b);
  if(b){
    if(!b.smokes)b.smokes=[];
    for(var i=0;i<3;i++){
      var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,transparent:true,opacity:0.3,depthWrite:false}));
      sp.position.set(x,y+0.85,z);sp.scale.set(0.5,0.5,1);
      sp.name="aSmoke";sp.userData={x:x,y:y+0.85,z:z,off:i/3};
      g.add(sp);
      b.smokes.push({sp:sp,x:x,y:y+0.85,z:z,off:i/3});
    }
  }
}
function banner(g,x,y,z,color){
  cyl(g,0.03,0.03,0.95,x,y,z,0x6b4a2f,6);
  var rod=cyl(g,0.03,0.03,0.62,x,y+0.42,z+0.05,0xffc21c,6);rod.rotation.z=Math.PI/2;
  var cloth=new THREE.Group();cloth.position.set(x,y+0.4,z+0.05);cloth.name="aBanner";g.add(cloth);
  extr(cloth,[[-0.26,0],[0.26,0],[0.26,-0.74],[0,-0.58],[-0.26,-0.74]],
    0.04,color,0,0,0,0.015,0.85);
  extr(cloth,[[-0.26,-0.66],[0.26,-0.66],[0.26,-0.74],[0,-0.58],[-0.26,-0.74]],
    0.045,0xffc21c,0,0,0,0.01,0.5);
  crystal(cloth,0.1,0,-0.32,0.07,0x19d3c5);
  return cloth;
}
/* ---------- building model helpers (chunky game look) ---------- */
var contactGeo=null, contactMat=null;
function contactShadow(g,w,h,op){
  if(!contactGeo)contactGeo=new THREE.PlaneGeometry(1,1);
  if(!contactMat)contactMat=new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,
    opacity:0.78,depthWrite:false});
  var m=new THREE.Mesh(contactGeo,contactMat);
  m.rotation.x=-Math.PI/2;m.position.y=0.025;m.scale.set(w*1.32,h*1.32,1);
  m.renderOrder=1;m.userData.noTex=true;
  g.add(m);return m;
}
function platform(g,t,topColor){
  contactShadow(g,t.w,t.h);
  box(g,t.w+0.2,0.09,t.h+0.2,0,0.045,0,0x35265a); /* dark outline plinth */
  box(g,t.w+0.1,0.1,t.h+0.1,0,0.05,0,0x4a3a6b);
  box(g,t.w-0.04,0.16,t.h-0.04,0,0.13,0,0x8a76b8);
  box(g,t.w-0.3,0.15,t.h-0.3,0,0.22,0,topColor||0xe8d8ae);
  box(g,t.w-0.02,0.05,0.09,0,0.24,t.h/2-0.06,0xffc21c);
  box(g,t.w-0.02,0.05,0.09,0,0.24,-t.h/2+0.06,0xffc21c);
  box(g,0.09,0.05,t.h-0.02,t.w/2-0.06,0.24,0,0xffc21c);
  box(g,0.09,0.05,t.h-0.02,-t.w/2+0.06,0.24,0,0xffc21c);
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(sg){
    sph(g,0.075,sg[0]*(t.w/2-0.06),0.28,sg[1]*(t.h/2-0.06),0xffd76e,1);});
  /* yard dressing: the building sits in its own little plot */
  box(g,t.w-0.55,0.07,0.24,0,0.31,-t.h/2+0.22,0x37b58a); /* back grass strip */
  cyl(g,0.17,0.19,0.06,0,0.32,t.h/2-0.24,0xcbb8e8,10);   /* stepping stones */
  cyl(g,0.13,0.15,0.06,-0.36,0.32,t.h/2-0.42,0xbcaee4,10);
  cyl(g,0.13,0.15,0.06,0.36,0.32,t.h/2-0.42,0xbcaee4,10);
  for(var ei=0;ei<5;ei++) /* front edge stones */
    sph(g,0.085,-t.w/2+0.38+ei*(t.w-0.76)/4,0.33,t.h/2-0.13,ei%2?0x9a86b8:0x8a76b8,0.7);
  [-1,1].forEach(function(sg){ /* corner flower bushes */
    sph(g,0.16,sg*(t.w/2-0.3),0.38,t.h/2-0.34,0x2fa67e,0.78);
    sph(g,0.07,sg*(t.w/2-0.36),0.52,t.h/2-0.28,0xff8fb8,0.9);
    sph(g,0.06,sg*(t.w/2-0.22),0.5,t.h/2-0.42,0xfff3b0,0.9);
    sph(g,0.14,sg*(t.w/2-0.28),0.36,-t.h/2+0.3,0x37b58a,0.78);
  });
  return 0.3;
}
function winFrame(g,x,y,z,w,h,ry){
  h=h*1.18;
  var grp=new THREE.Group();grp.position.set(x,y,z);if(ry)grp.rotation.y=ry;g.add(grp);
  box(grp,w+0.16,h+0.16,0.07,0,0,0,0xf7f3ea);
  box(grp,w,h,0.09,0,0,0.02,0xffe9a8);
  box(grp,w+0.26,0.09,0.16,0,-h/2-0.1,0.04,0x8a5a33);
  return grp;
}
function doorFrame(g,x,y,z,w,h,ry){
  /* doors clearly taller than an NPC: stretch up, keep the threshold put */
  var nh=h*1.22; y=y-h/2+nh/2; h=nh; w=w*1.1;
  var grp=new THREE.Group();grp.position.set(x,y,z);if(ry)grp.rotation.y=ry;g.add(grp);
  box(grp,w+0.2,h+0.14,0.08,0,0.02,0,0x6b4a2f);
  box(grp,w,h,0.1,0,0,0.03,0x4a3220);
  box(grp,w+0.34,0.1,0.34,0,-h/2-0.02,0.14,0x9a86b8);
  return grp;
}
function cornerBeams(g,w,d,y0,hgt){
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(sg){
    box(g,0.15,hgt,0.15,sg[0]*(w/2-0.05),y0+hgt/2,sg[1]*(d/2-0.05),0x6b4a2f);
  });
}
function hipRoof(g,w,h,d,x,y,z,color,eaveColor){
  box(g,w+0.1,0.1,d+0.1,x,y-h/2-0.05,z,0x2e1f45); /* shadow line under the eave */
  box(g,w+0.24,0.13,d+0.24,x,y-h/2+0.05,z,eaveColor||0x6b4a2f);
  var r=roof(g,w,h,d,x,y,z,color);
  [0.3,0.58,0.82].forEach(function(t){
    var stripe=box(g,w*(1.02-t*0.55),0.055,0.16,x,y-h/2+h*t+0.03,z+(d/2)*(1-t)+0.03,eaveColor||0x6b4a2f);
    stripe.rotation.x=-Math.atan2(h,d/2);
    var stripe2=box(g,w*(1.02-t*0.55),0.055,0.16,x,y-h/2+h*t+0.03,z-(d/2)*(1-t)-0.03,eaveColor||0x6b4a2f);
    stripe2.rotation.x=Math.atan2(h,d/2);
  });
  box(g,w*0.44,0.14,0.22,x,y+h/2-0.02,z,eaveColor||0x6b4a2f);
  sph(g,0.1,x-w*0.24,y+h/2+0.02,z,0xffc21c,1);
  sph(g,0.1,x+w*0.24,y+h/2+0.02,z,0xffc21c,1);
  sph(g,0.13,x,y+h/2+0.08,z,0xffd76e,1); /* ridge finial catches the sun */
  return r;
}
function coinPile(g,x,z,r){
  cyl(g,r,r*1.18,0.16,x,0.36,z,0xffc21c,14);
  cyl(g,r*0.68,r*0.85,0.15,x+0.05,0.5,z-0.03,0xffd76e,14);
  sph(g,r*0.42,x-0.04,0.62,z+0.04,0xffc21c,0.72);
  var coin=cyl(g,0.11,0.11,0.035,x+r*0.85,0.4,z+r*0.5,0xffd21c,12);
  coin.rotation.z=0.5;
}
/* ---------- Phase C painted shading ----------
   Baked vertex colours: top faces lightest, sun side mid, shade side darkest
   (consistent sun from +x/+y/+z), warm light / cool shade tint, plus soft
   ambient-occlusion darkening toward a building's base. Zero extra draw
   calls and no per-frame cost, so phone performance is untouched. */
var shadeMatCache={};
function shadedMat(m){
  if(!m||!m.isMeshStandardMaterial||m.transparent||m.vertexColors)return m;
  if(!shadeMatCache[m.uuid]){
    var c=m.clone();c.vertexColors=true;shadeMatCache[m.uuid]=c;
  }
  return shadeMatCache[m.uuid];
}
function bakeShade(geo,matrix,opts){
  opts=opts||{};
  var pos=geo.attributes.position,nor=geo.attributes.normal;
  if(!pos||!nor)return;
  /* existing vertex colours are kept as a multiplier when re-merging an
     already-merged mesh; without a tint they mean "already shaded" */
  var existing=geo.attributes.color;
  if(existing&&!opts.tint)return;
  var tint=opts.tint||null;
  var n=pos.count,cols=new Float32Array(n*3);
  var nm=matrix?new THREE.Matrix3().getNormalMatrix(matrix):null;
  var strength=opts.strength==null?1:opts.strength;
  var v=new THREE.Vector3(),nv=new THREE.Vector3();
  for(var i=0;i<n;i++){
    v.fromBufferAttribute(pos,i);nv.fromBufferAttribute(nor,i);
    if(matrix){v.applyMatrix4(matrix);nv.applyMatrix3(nm).normalize();}
    var d=nv.x*0.5+nv.y*0.8+nv.z*0.3; /* dot with sun direction */
    var f=0.845+0.25*Math.max(-0.45,Math.min(1,d));
    f=Math.max(0.73,Math.min(1.08,f));
    if(opts.ao!=null){ /* base AO: darker where the model meets the ground */
      var t=Math.max(0,Math.min(1,(v.y-opts.ao)/1.15));
      f*=0.78+0.22*(t*t*(3-2*t));
    }
    if(opts.depth&&v.y<-1)f*=Math.max(0.74,1+(v.y+1)*0.015); /* cliff depth */
    f=1+(f-1)*strength;
    var warm=Math.max(0,d),cool=Math.max(0,-d);
    var er=existing?existing.getX(i):1,eg=existing?existing.getY(i):1,
        eb=existing?existing.getZ(i):1;
    cols[i*3]=er*(tint?tint.r:1)*f*(1+0.045*warm);
    cols[i*3+1]=eg*(tint?tint.g:1)*f;
    cols[i*3+2]=eb*(tint?tint.b:1)*f*(1-0.035*warm+0.04*cool);
  }
  geo.setAttribute("color",new THREE.BufferAttribute(cols,3));
}
/* shade meshes mergeStatic left alone (animated heads, crystals, flames) */
function shadeRemaining(root,opts){
  function walk(node,parentM,isRoot){
    var m=parentM;
    if(!isRoot){node.updateMatrix();m=new THREE.Matrix4().multiplyMatrices(parentM,node.matrix);}
    if(node.isMesh&&!node.isInstancedMesh&&node.material&&!Array.isArray(node.material)
       &&node.material.isMeshStandardMaterial&&!node.material.transparent
       &&node.geometry&&!node.geometry.attributes.color){
      node.geometry=node.geometry.clone();
      bakeShade(node.geometry,m,opts);
      node.material=shadedMat(node.material);
    }
    (node.children||[]).slice().forEach(function(c){walk(c,m,false);});
  }
  walk(root,new THREE.Matrix4(),true);
}
/* ---------- Phase 6 draw-call diet ----------
   Static meshes merge into a handful of "buckets" per building/character
   instead of one draw call per material colour: the material colour is
   baked into vertex colours (times the painted shade), so every mesh that
   shares a texture kind / emissive / transparency / shading style becomes
   ONE draw call with a shared white vertex-colour material. Final colour
   is map x colour x shade either way, so the look is unchanged. */
var bucketMatCache={};
function bucketParams(m){
  /* coarse roughness/metalness steps: specular differences below this are
     invisible at phone size, and it collapses dozens of near-identical
     character/building materials into one bucket */
  /* perf overhaul: two roughness / two metalness steps only. At phone
     size the specular difference is invisible, but it halves the bucket
     count on characters (21-29 meshes -> ~12) and buildings alike. */
  var rv=m.roughness==null?0.8:m.roughness;
  var rough=rv<0.55?0.35:0.82;
  var metal=(m.metalness||0)<0.18?0:0.5;
  return {rough:rough,metal:metal};
}
function isGlowMat(m){
  /* self-lit parts (crystals, runes, eyes): diffuse colour == emissive
     colour, so an unlit vertex-colour bucket reproduces the look and
     every glow colour collapses into ONE bucket instead of one per hue */
  return m.isMeshStandardMaterial&&!m.map&&!m.emissiveMap&&
    (m.emissiveIntensity||0)>=0.5&&m.emissive.getHex()!==0;
}
function bucketKey(m){
  if(isGlowMat(m)){
    return ["glow",m.transparent?1:0,m.opacity,m.depthWrite?1:0,m.side,
      m.blending,m.alphaTest||0].join("|");
  }
  if(m.isMeshStandardMaterial){
    var p=bucketParams(m);
    return ["std",m.map?m.map.uuid:"-",m.emissiveMap?m.emissiveMap.uuid:"-",
      m.bumpMap?1:0,m.transparent?1:0,m.opacity,m.depthWrite?1:0,m.side,m.blending,
      m.flatShading?1:0,p.rough,p.metal,m.emissive.getHex(),
      Math.round((m.emissiveIntensity||0)*2)/2,m.alphaTest||0].join("|");
  }
  if(m.isMeshBasicMaterial){
    return ["basic",m.map?m.map.uuid:"-",m.transparent?1:0,m.opacity,
      m.depthWrite?1:0,m.side,m.blending,m.alphaTest||0,m.fog?1:0].join("|");
  }
  return null; /* shader/other materials stay unmerged */
}
function bucketMat(m,key){
  if(bucketMatCache[key])return bucketMatCache[key];
  var c;
  if(key.indexOf("glow|")===0){
    c=new THREE.MeshBasicMaterial({transparent:!!m.transparent,opacity:m.opacity,
      depthWrite:m.depthWrite,side:m.side,blending:m.blending,
      alphaTest:m.alphaTest||0,vertexColors:true});
  }else if(m.isMeshStandardMaterial){
    var p=bucketParams(m);
    c=new THREE.MeshStandardMaterial({map:m.map||null,
      emissiveMap:m.emissiveMap||null,bumpMap:m.bumpMap||null,bumpScale:m.bumpScale,
      roughness:p.rough,metalness:p.metal,emissive:m.emissive.getHex(),
      emissiveIntensity:m.emissiveIntensity,flatShading:!!m.flatShading,
      transparent:!!m.transparent,opacity:m.opacity,depthWrite:m.depthWrite,
      side:m.side,blending:m.blending,alphaTest:m.alphaTest||0,vertexColors:true});
  }else{
    c=new THREE.MeshBasicMaterial({map:m.map||null,transparent:!!m.transparent,
      opacity:m.opacity,depthWrite:m.depthWrite,side:m.side,blending:m.blending,
      alphaTest:m.alphaTest||0,fog:m.fog,vertexColors:true});
  }
  bucketMatCache[key]=c;
  return c;
}
function mergeStatic(root,skipRoots,opts){
  if(!THREE.BufferGeometryUtils||!THREE.BufferGeometryUtils.mergeGeometries)return;
  opts=opts||{};
  var skip=new Set();
  (skipRoots||[]).forEach(function(r){if(r)r.traverse(function(o){skip.add(o);});});
  var byMat=new Map(), toRemove=[];
  function walk(node,parentM,isRoot){
    var m=parentM;
    if(!isRoot){node.updateMatrix();m=new THREE.Matrix4().multiplyMatrices(parentM,node.matrix);}
    if(node.isMesh&&!node.isInstancedMesh&&!skip.has(node)&&node.material&&
       !Array.isArray(node.material)&&node.material.color){
      var key=bucketKey(node.material);
      if(key){
        var geo=node.geometry.clone();
        if(geo.index)geo=geo.toNonIndexed();
        Object.keys(geo.attributes).forEach(function(k){
          if(k!=="position"&&k!=="normal"&&k!=="uv"&&k!=="color")geo.deleteAttribute(k);
        });
        if(!geo.attributes.uv){
          var n=geo.attributes.position.count;
          geo.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(n*2),2));
        }
        geo.applyMatrix4(m);
        /* glow bucket is unlit: bake the emissive brightness into the
           vertex colour so crystals stay as bright as before */
        var tint=isGlowMat(node.material)?
          node.material.color.clone().multiplyScalar(1.45):node.material.color;
        bakeShade(geo,null,Object.assign({},opts,{tint:tint}));
        if(!byMat.has(key))byMat.set(key,{mat:bucketMat(node.material,key),
          geos:[],cast:false,recv:false,order:node.renderOrder||0});
        var e=byMat.get(key);e.geos.push(geo);
        e.cast=e.cast||node.castShadow;e.recv=e.recv||node.receiveShadow;
        if((node.renderOrder||0)>e.order)e.order=node.renderOrder||0;
        toRemove.push(node);return;
      }
    }
    (node.children||[]).slice().forEach(function(c){walk(c,m,false);});
  }
  walk(root,new THREE.Matrix4(),true);
  if(toRemove.length<2)return;
  toRemove.forEach(function(n){if(n.parent)n.parent.remove(n);});
  byMat.forEach(function(e){
    var merged=e.geos.length===1?e.geos[0]:THREE.BufferGeometryUtils.mergeGeometries(e.geos,false);
    /* opts.uniqueMaterial: caller animates opacity (lightning bolts), so
       this merged mesh must not share the bucket material */
    var mat=opts.uniqueMaterial?e.mat.clone():e.mat;
    if(!merged){
      e.geos.forEach(function(g2){
        var mm=new THREE.Mesh(g2,mat);mm.castShadow=e.cast;mm.receiveShadow=e.recv;
        mm.renderOrder=e.order;root.add(mm);
      });
      return;
    }
    merged.userData.shared=true;
    var mesh=new THREE.Mesh(merged,mat);
    mesh.castShadow=e.cast;mesh.receiveShadow=e.recv;
    mesh.renderOrder=e.mat.transparent?Math.max(1,e.order):e.order;
    root.add(mesh);
  });
}
/* Building glow sprites (crystals, lamps, windows) become ONE additive
   Points draw call per building instead of one sprite draw call each.
   Per-point colour/size/base-opacity are baked; the night boost + pulse
   that used to animate every sprite is now two shader uniforms. */
function convertGlowsToPoints(g,b){
  var sprites=[];
  g.traverse(function(o){if(o.isSprite&&o.name!=="aSmoke")sprites.push(o);});
  if(!sprites.length){b.glowMat=null;return;}
  g.updateMatrixWorld(true);
  var n=sprites.length,pos=new Float32Array(n*3),col=new Float32Array(n*3),
      dat=new Float32Array(n*2),v=new THREE.Vector3(),sc=new THREE.Vector3();
  sprites.forEach(function(sp,i){
    sp.getWorldPosition(v);g.worldToLocal(v);
    pos[i*3]=v.x;pos[i*3+1]=v.y;pos[i*3+2]=v.z;
    var c=sp.material.color;
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;
    sp.getWorldScale(sc);
    dat[i*2]=sc.x;dat[i*2+1]=sp.material.opacity;
    if(sp.parent)sp.parent.remove(sp);
  });
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  geo.setAttribute("color",new THREE.BufferAttribute(col,3));
  geo.setAttribute("aData",new THREE.BufferAttribute(dat,2));
  var mat=new THREE.ShaderMaterial({
    uniforms:{uMap:{value:glowTex},uBoost:{value:0.72},uSizeMul:{value:0.92},
      uHeight:{value:renderer.domElement.height||800}},
    vertexShader:[
      "attribute vec2 aData;",
      "varying vec4 vColor;",
      "uniform float uBoost;uniform float uSizeMul;uniform float uHeight;",
      "void main(){",
      "  vColor=vec4(color,min(0.96,aData.y*uBoost));",
      "  vec4 mv=modelViewMatrix*vec4(position,1.0);",
      "  gl_PointSize=aData.x*uSizeMul*0.5*uHeight*projectionMatrix[1][1]/max(1.0,-mv.z);",
      "  gl_Position=projectionMatrix*mv;",
      "}"].join("\n"),
    fragmentShader:[
      "uniform sampler2D uMap;",
      "varying vec4 vColor;",
      "void main(){",
      "  vec4 tex=texture2D(uMap,gl_PointCoord);",
      "  gl_FragColor=vec4(vColor.rgb,tex.a*vColor.a);",
      "  #include <tonemapping_fragment>",
      "  #include <colorspace_fragment>",
      "}"].join("\n"),
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexColors:true});
  var pts=new THREE.Points(geo,mat);
  pts.name="aGlowPoints";pts.frustumCulled=false;pts.renderOrder=3;
  g.add(pts);
  b.glowMat=mat;
}
function buildModelFresh(b){
  var t=TYPES[b.type], lv=b.level, acc=ACCENT[Math.min(lv-1,4)];
  var g=new THREE.Group();
  b.smokes=[];b.water=null;b.cart=null;b.canopy=null;
  b.fill=null;b.dummy=null;b.swirl=null;b.guard=null;b.spin=null;b.bubbles=[];b.ripples=[];b.banners=[];
  var s=1+0.05*(lv-1);
  if(t.decoArt){buildDecoArt(g,b);}
  else if(b.type==="core"){
    contactShadow(g,3.2,3.2);
    box(g,2.96,0.22,2.96,0,0.11,0,0x8a76b8);
    box(g,2.6,0.22,2.6,0,0.32,0,0xa68fd0);
    box(g,2.24,0.2,2.24,0,0.52,0,0xcbb8e8);
    box(g,2.3,0.09,2.3,0,0.44,0,0xffc21c);
    cyl(g,0.92,1.12,0.85,0,1.05,0,0x8a76b8,8);
    cyl(g,0.72,0.9,0.62,0,1.76,0,0xa68fd0,8);
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(sg){
      cyl(g,0.13,0.16,1.5,sg[0]*1.02,1.32,sg[1]*1.02,0xd9c6ff,8);
      sph(g,0.17,sg[0]*1.02,2.14,sg[1]*1.02,0xffc21c,1);
      box(g,0.34,0.16,0.34,sg[0]*1.02,0.62,sg[1]*1.02,0x8a76b8);
    });
    var ring=new THREE.Mesh(new THREE.TorusGeometry(0.88,0.09,10,28),mat(0xffc21c,0.3,0.7));
    ring.rotation.x=Math.PI/2;ring.position.y=2.32;ring.castShadow=true;g.add(ring);
    b.crystal=crystal(g,0.74,0,3.3,0,0x9b5de5);
    crystal(g,0.3,-1.02,2.62,-1.02,0x19d3c5);
    crystal(g,0.3,1.02,2.62,1.02,0xff4fa3);
    crystal(g,0.25,1.02,2.52,-1.02,0xffc21c);
    crystal(g,0.25,-1.02,2.52,1.02,0x19d3c5);
    doorFrame(g,0,0.95,1.06,0.62,0.92);
    winFrame(g,-0.62,1.5,0.94,0.34,0.44);
    winFrame(g,0.62,1.5,0.94,0.34,0.44);
    banner(g,-1.18,1.85,1.18,0x7b4fd0);banner(g,1.18,1.85,1.18,0xff4fa3);
    flagPole(g,-1.32,0.2,1.32,0xff4fa3,b);
    coinPile(g,1.18,1.05,0.3);
    sph(g,0.2,-1.22,0.72,1.22,0x2fa67e,0.78);
    sph(g,0.09,-1.3,0.9,1.3,0xff8fb8,0.9);sph(g,0.08,-1.12,0.88,1.14,0xfff3b0,0.9);
    cyl(g,0.2,0.23,0.07,0,0.66,1.32,0xcbb8e8,10);
    if(lv>=2){
      banner(g,-1.18,1.85,-1.18,0x19d3c5);banner(g,1.18,1.85,-1.18,0xffc21c);
      crystal(g,0.24,-1.28,1.15,0,0xff8fd0);crystal(g,0.24,1.28,1.15,0,0x19d3c5);
      box(g,2.42,0.1,0.1,0,1.28,1.18,0xffc21c);box(g,2.42,0.1,0.1,0,1.28,-1.18,0xffc21c);
    }
    if(lv>=3){
      crystal(g,0.36,0,2.38,0,0xffd21c);
      var ring2=new THREE.Mesh(new THREE.TorusGeometry(1.12,0.055,8,32),mat(0x19d3c5,0.28,0.45));
      ring2.rotation.x=Math.PI/2;ring2.position.y=2.72;ring2.castShadow=true;g.add(ring2);
      [[-1.34,0],[1.34,0],[0,-1.34],[0,1.34]].forEach(function(pp,i){
        cyl(g,0.09,0.13,1.75,pp[0],1.35,pp[1],0xd9c6ff,8);
        crystal(g,0.23,pp[0],2.48,pp[1],[0xff4fa3,0x19d3c5,0xffc21c,0x9b5de5][i]);
      });
      flagPole(g,1.32,0.2,1.32,0x19d3c5,b);
    }
    if(lv>=4){
      var halo=new THREE.Mesh(new THREE.TorusGeometry(1.02,0.07,9,36),mat(0xffd21c,0.24,0.75));
      halo.rotation.x=Math.PI/2.25;halo.rotation.z=0.22;halo.position.y=3.72;halo.castShadow=true;g.add(halo);
      for(var ci4=0;ci4<6;ci4++){
        var ca4=ci4/6*Math.PI*2;
        crystal(g,0.2,Math.cos(ca4)*1.28,3.18+((ci4%2)*0.24),Math.sin(ca4)*1.28,
          [0xff4fa3,0x19d3c5,0xffd21c][ci4%3]);
      }
      box(g,2.72,0.13,2.72,0,0.72,0,0xffc21c);
      [[-1.3,-1.3],[1.3,-1.3],[1.3,1.3],[-1.3,1.3]].forEach(function(pp){
        cyl(g,0.1,0.15,1.15,pp[0],1.55,pp[1],0x4a3a6b,8);
        crystal(g,0.26,pp[0],2.35,pp[1],0xff4fa3);
      });
      banner(g,-1.34,2.25,0,0x9b5de5);banner(g,1.34,2.25,0,0xff4fa3);
      var coreGlow4=glowSprite(0x9b5de5,4.4,0.42);coreGlow4.position.set(0,3.25,0);g.add(coreGlow4);
    }
    if(lv>=5){
      crystal(g,0.46,0,4.42,0,0xffd21c);
      crystal(g,0.3,-0.72,3.95,-0.42,0xff4fa3);crystal(g,0.3,0.72,3.95,0.42,0x19d3c5);
      var crown=new THREE.Mesh(new THREE.TorusGeometry(0.78,0.09,9,32),mat(0xffc21c,0.22,0.8));
      crown.rotation.x=Math.PI/2;crown.position.y=4.05;crown.castShadow=true;g.add(crown);
      for(var ci5=0;ci5<8;ci5++){
        var ca5=ci5/8*Math.PI*2+0.2;
        sph(g,0.11,Math.cos(ca5)*0.82,4.18,Math.sin(ca5)*0.82,0xfff3b0,1);
      }
      box(g,2.9,0.16,0.16,0,0.92,1.38,0xffd21c);box(g,2.9,0.16,0.16,0,0.92,-1.38,0xffd21c);
      box(g,0.16,0.16,2.9,1.38,0.92,0,0xffd21c);box(g,0.16,0.16,2.9,-1.38,0.92,0,0xffd21c);
      var coreGlow5=glowSprite(0xffd21c,5.4,0.5);coreGlow5.position.set(0,3.65,0);g.add(coreGlow5);
    }
    if(lv>=6){
      var ring6=new THREE.Mesh(new THREE.TorusGeometry(1.3,0.06,8,36),mat(0xb07fe8,0.26,0.5));
      ring6.rotation.x=Math.PI/2.6;ring6.rotation.z=-0.3;ring6.position.y=3.1;ring6.castShadow=true;g.add(ring6);
      for(var ci6=0;ci6<6;ci6++){var ca6=ci6/6*Math.PI*2+0.5;
        crystal(g,0.24,Math.cos(ca6)*1.42,2.1,Math.sin(ca6)*1.42,ci6%2?0x7b2e8f:0xffd21c);}
      banner(g,-1.34,2.25,-1.34,0x7b2e8f);banner(g,1.34,2.25,-1.34,0x19d3c5);
    }
    if(lv>=7){
      crystal(g,0.52,0,5.15,0,0xff4fa3);
      var crown7=new THREE.Mesh(new THREE.TorusGeometry(0.95,0.08,9,36),mat(0xb07fe8,0.24,0.7));
      crown7.rotation.x=Math.PI/2;crown7.position.y=4.72;crown7.castShadow=true;g.add(crown7);
      flagPole(g,-1.32,0.2,-1.32,0xb07fe8,b);flagPole(g,1.32,0.2,-1.32,0xffd21c,b);
    }
    if(lv>=8){
      crystal(g,0.62,0,5.95,0,0xffffff);
      var halo8=new THREE.Mesh(new THREE.TorusGeometry(1.25,0.09,10,40),mat(0xffd21c,0.2,0.85));
      halo8.rotation.x=Math.PI/2.15;halo8.rotation.z=0.35;halo8.position.y=5.35;halo8.castShadow=true;g.add(halo8);
      for(var ci8=0;ci8<8;ci8++){var ca8=ci8/8*Math.PI*2;
        sph(g,0.13,Math.cos(ca8)*1.3,4.95+((ci8%2)*0.3),Math.sin(ca8)*1.3,0xfff3b0,1);}
      var coreGlow8=glowSprite(0xffffff,6.4,0.55);coreGlow8.position.set(0,4.6,0);g.add(coreGlow8);
    }
  }else if(b.type==="goldMine"){
    platform(g,t,0xe8d8ae);
    box(g,1.34,1.0,1.24,-0.18,0.8,0,0xb08968);
    cornerBeams(g,1.34,1.24,0.3,1.0);
    box(g,1.42,0.13,1.32,-0.18,1.32,0,0x6b4a2f);
    hipRoof(g,1.8,0.82,1.66,-0.18,1.82,0,0x8a5a33,0x5f3d20);
    doorFrame(g,-0.18,0.72,0.63,0.52,0.8);
    winFrame(g,-0.62,1.02,0.63,0.32,0.38);
    chimney(g,-0.68,2.05,-0.34,b);
    /* mine mound with dark entrance */
    var mound=sph(g,0.52,0.68,0.42,-0.42,0x8a76b8,0.92);
    mound.castShadow=true;
    box(g,0.44,0.52,0.1,0.68,0.56,0.06,0x2a1c40);
    box(g,0.56,0.12,0.12,0.68,0.86,0.08,0x6b4a2f);
    crystal(g,0.17,0.42,0.95,-0.55,0xffc21c);
    /* rails + cart full of gold */
    box(g,0.07,0.06,1.5,0.44,0.33,0.32,0x6b4a2f);
    box(g,0.07,0.06,1.5,0.86,0.33,0.32,0x6b4a2f);
    for(var ri=0;ri<4;ri++)box(g,0.56,0.05,0.13,0.65,0.31,-0.28+ri*0.4,0x8a5a33);
    /* cart rolls back and forth on its rails (animated group) */
    var cart=new THREE.Group();cart.position.set(0.65,0,0.55);g.add(cart);b.cart=cart;
    box(cart,0.54,0.32,0.64,0,0.56,0,0x8a5a33);
    box(cart,0.6,0.09,0.7,0,0.74,0,0x6b4a2f);
    sph(cart,0.24,0,0.82,0,0xffc21c,0.75);
    sph(cart,0.15,0.14,0.86,0.14,0xffd76e,0.8);
    [[-0.2,-0.22],[0.2,-0.22],[-0.2,0.22],[0.2,0.22]].forEach(function(wp){
      var wh=cyl(cart,0.11,0.11,0.07,wp[0],0.4,wp[1],0x33334d,10);
      wh.rotation.z=Math.PI/2;
    });
    mergeStatic(cart);
    var goldFill=new THREE.Group();goldFill.position.set(0.62,0,0.08);
    goldFill.name="aFill";g.add(goldFill);b.fill=goldFill;
    coinPile(goldFill,0,0,0.3);
    cyl(g,0.06,0.08,1.2,0.78,0.9,0.62,0x6b4a2f,7);
    box(g,0.72,0.08,0.08,0.55,1.48,0.62,0x6b4a2f);
    if(lv>=2)crystal(g,0.24,-0.18,2.42,0,0xffd21c);
  }else if(b.type==="elixirCol"){
    platform(g,t,0xf3d9ec);
    cyl(g,0.78,0.94,0.52,0,0.56,0,0x9a86b8,12);
    cyl(g,0.86,0.86,0.14,0,0.86,0,0x19a79b,12);
    var orb=sph(g,0.6,0,1.52,0,0xff4fa3,1.06);
    orb.material=mat(0xff4fa3,0.16,0,0xff2b8f);
    orb.name="aFill";b.fill=orb;
    var orbRing=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.055,8,26),mat(0xffc21c,0.32,0.65));
    orbRing.rotation.x=Math.PI/2.4;orbRing.position.y=1.52;orbRing.castShadow=true;g.add(orbRing);
    [[-0.58,-0.58],[0.58,-0.58],[0.58,0.58],[-0.58,0.58]].forEach(function(pp){
      cyl(g,0.055,0.07,1.15,pp[0],0.95,pp[1],0x19a79b,7);
      sph(g,0.09,pp[0],1.56,pp[1],0xffc21c,1);
    });
    b.crystal=crystal(g,0.23,0,2.5,0,0xff8fd0);
    cyl(g,0.09,0.12,0.72,0.72,0.66,0.42,0x19d3c5,8);
    sph(g,0.19,0.72,1.1,0.42,0x7bf0e2,1);
    var pipe=cyl(g,0.06,0.06,0.85,-0.72,0.75,-0.3,0x9aa4b8,8);
    pipe.rotation.z=0.5;
    sph(g,0.17,0.55,2.02,0.3,0xff8fd0,1);sph(g,0.12,-0.5,2.22,-0.25,0xffc2da,1);
    sph(g,0.1,0.22,2.6,-0.4,0xff8fd0,1);
    var eGlow=glowSprite(0xff4fa3,2.7,0.42);eGlow.position.set(0,1.55,0);g.add(eGlow);
    if(lv>=2)sph(g,0.3,-0.7,0.92,-0.42,0xff8fd0,1);
  }else if(b.type==="goldStore"){
    platform(g,t,0xe8d8ae);
    cyl(g,0.84,0.96,1.2,0,0.9,0,0xd9a441,14);
    cyl(g,0.97,0.97,0.17,0,1.42,0,0x8a5a33,14);
    cyl(g,0.99,0.99,0.15,0,0.44,0,0x8a5a33,14);
    sph(g,0.84,0,1.5,0,0xffc21c,0.64);
    cyl(g,0.2,0.26,0.18,0,2.02,0,0x8a5a33,10);
    crystal(g,0.21,0,2.34,0,0xffd21c);
    doorFrame(g,0,0.82,0.9,0.56,0.9);
    winFrame(g,-0.58,1.18,0.72,0.3,0.36,0.6);
    winFrame(g,0.58,1.18,0.72,0.3,0.36,-0.6);
    coinPile(g,0.74,0.68,0.34);
    coinPile(g,-0.78,0.55,0.26);
    if(lv>=3)crystal(g,0.2,0.8,1.5,-0.4,acc);
  }else if(b.type==="elixirStore"){
    platform(g,t,0xf3d9ec);
    cyl(g,0.82,0.92,1.5,0,1.05,0,0xff7ac0,14);
    cyl(g,0.94,0.94,0.2,0,1.82,0,0x8a76b8,14);
    cyl(g,0.95,0.95,0.18,0,0.4,0,0x8a76b8,14);
    cyl(g,0.9,0.9,0.12,0,1.12,0,0xffc21c,14);
    sph(g,0.5,0,1.92,0,0xff8fd0,0.55);
    b.crystal=crystal(g,0.25,0,2.42,0,0xff4fa3);
    box(g,0.2,1.05,0.08,0.42,1.05,0.8,0xffe9a8);
    box(g,0.3,1.18,0.06,0.42,1.05,0.77,0x6b4a2f);
    cyl(g,0.085,0.085,1.0,0.88,0.8,0.32,0x19d3c5,8);
    sph(g,0.14,0.88,1.36,0.32,0x7bf0e2,1);
    var valve=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.045,8,18),mat(0xf0442e,0.5));
    valve.position.set(-0.72,0.95,0.55);valve.rotation.y=0.7;valve.castShadow=true;g.add(valve);
    sph(g,0.13,-0.55,2.2,0.35,0xffc2da,1);
    if(lv>=3)crystal(g,0.2,-0.8,1.6,-0.4,acc);
  }else if(b.type==="barracks"){
    platform(g,t,0xf0c8b8);
    box(g,2.54,1.1,1.54,0,0.85,0,0xc96f4a);
    cornerBeams(g,2.54,1.54,0.3,1.1);
    box(g,2.66,0.14,1.66,0,1.44,0,0x6b4a2f);
    hipRoof(g,3.05,0.95,2.0,0,1.98,0,0x7a2e4d,0x5c2138);
    doorFrame(g,0,0.8,0.78,0.66,0.98);
    winFrame(g,-0.9,1.02,0.78,0.44,0.5);
    winFrame(g,0.9,1.02,0.78,0.44,0.5);
    /* shield sign over the door */
    var sign=new THREE.Group();sign.position.set(0,1.62,0.86);g.add(sign);
    box(sign,0.56,0.62,0.07,0,0,0,0xffc21c);
    box(sign,0.46,0.52,0.09,0,0,0.02,0xf0442e);
    var signTip=cone(sign,0.26,0.3,0,-0.44,0.02,0xf0442e,4);
    signTip.rotation.z=Math.PI;signTip.scale.z=0.35;signTip.rotation.y=Math.PI/4;
    crystal(sign,0.13,0,0.04,0.1,0xffd21c);
    var sw1=box(g,0.08,1.05,0.08,-0.3,2.62,0,0xdfe6f2);sw1.rotation.z=0.62;
    var sw2=box(g,0.08,1.05,0.08,0.3,2.62,0,0xdfe6f2);sw2.rotation.z=-0.62;
    box(g,0.3,0.07,0.09,-0.56,2.28,0,0xffc21c);box(g,0.3,0.07,0.09,0.56,2.28,0,0xffc21c);
    chimney(g,-1.05,2.25,-0.35,b);
    banner(g,-1.12,1.6,0.84,0xf0442e);banner(g,1.12,1.6,0.84,0x7b4fd0);
    flagPole(g,1.32,0.25,-0.72,0xf0442e,b);
    box(g,0.44,0.44,0.44,-1.15,0.52,0.62,0xb08968);
    cyl(g,0.16,0.16,0.5,1.18,0.55,0.62,0x8a5a33,10);
    /* training dummy out front — rocks when troops are training */
    var dummy=new THREE.Group();dummy.position.set(0.78,0.3,0.98);dummy.name="aDummy";g.add(dummy);b.dummy=dummy;
    cyl(dummy,0.05,0.07,1.05,0,0.52,0,0x6b4a2f,7);
    var dummyArm=cyl(dummy,0.04,0.04,0.85,0,0.88,0,0x8a5a33,7);dummyArm.rotation.z=Math.PI/2;
    sph(dummy,0.21,0,1.22,0,0xd9b86a,1.05);
    sph(dummy,0.3,0,0.68,0,0xc96f4a,1.15);
    box(dummy,0.4,0.5,0.08,0,0.66,0.26,0xf0442e);
    crystal(dummy,0.1,0,0.68,0.34,0xffd21c);
    mergeStatic(dummy);
    if(lv>=2)crystal(g,0.23,0,2.95,0,acc);
  }else if(b.type==="camp"){
    contactShadow(g,3.1,3.1);
    var mat1=cyl(g,1.42,1.46,0.12,0,0.06,0,0x2fa67e,20);mat1.receiveShadow=true;
    cyl(g,1.5,1.5,0.07,0,0.035,0,0x1f7a5e,20);
    var rugRing=new THREE.Mesh(new THREE.TorusGeometry(1.34,0.045,8,30),mat(0xffc21c,0.4,0.4));
    rugRing.rotation.x=Math.PI/2;rugRing.position.y=0.13;g.add(rugRing);
    function tent(x,z,r,h,color,ry){
      var tg=new THREE.Group();tg.position.set(x,0.1,z);tg.rotation.y=ry;g.add(tg);
      cone(tg,r,h,0,h/2,0,color,10);
      cone(tg,r*0.42,h*0.4,0,h*0.86,0,0xf7f3ea,10);
      var flap=cone(tg,r*0.44,h*0.62,0,h*0.34,r*0.72,0x4a3220,4);
      flap.scale.set(0.8,1,0.4);flap.rotation.y=Math.PI/4;
      cyl(tg,0.03,0.03,0.42,0,h+0.16,0,0x6b4a2f,6);
      box(tg,0.34,0.2,0.03,0.18,h+0.28,0,color);
      return tg;
    }
    tent(-0.94,-0.96,0.6,1.12,0x19a79b,0.45);
    tent(0.98,-1.0,0.52,0.98,0xff8a5c,-0.4);
    cyl(g,0.36,0.42,0.24,0.28,0.22,0.38,0x6b4a2f,9);
    for(var si=0;si<6;si++){
      var sa=si/6*Math.PI*2;
      var st=new THREE.Mesh(new THREE.DodecahedronGeometry(0.13),mat(0x9a86b8));
      st.position.set(0.28+Math.cos(sa)*0.44,0.16,0.38+Math.sin(sa)*0.44);
      st.castShadow=true;g.add(st);
    }
    b.flame=cone(g,0.27,0.78,0.28,0.72,0.38,0xff8a3c,8);
    b.flame.material=mat(0xff8a3c,0.4,0,0xff6b1a);
    var flame2=cone(g,0.16,0.55,0.28,0.68,0.38,0xffd21c,8);
    flame2.material=mat(0xffd21c,0.4,0,0xffb300);
    var log1=cyl(g,0.09,0.09,0.85,0.28,0.36,0.38,0x7a4a2b,7);log1.rotation.z=Math.PI/2;
    var log2=cyl(g,0.09,0.09,0.85,0.28,0.36,0.38,0x6b4a2f,7);log2.rotation.x=Math.PI/2;
    var fGlow=glowSprite(0xff8a3c,2.0,0.5);fGlow.position.set(0.28,0.85,0.38);g.add(fGlow);
    box(g,0.44,0.44,0.44,1.12,0.34,0.72,0xb08968);
    box(g,0.36,0.36,0.36,1.08,0.74,0.68,0x8a5a33);
    cyl(g,0.2,0.2,0.56,-0.35,0.4,1.05,0x8a5a33,10);
    flagPole(g,1.3,0.1,1.18,0x19d3c5,b);
    for(var ci=0;ci<15;ci++){ /* stones ring the camp yard */
      var ca=ci/10*Math.PI*2+0.31;
      sph(g,0.11,Math.cos(ca)*1.52,0.09,Math.sin(ca)*1.52,ci%2?0x9a86b8:0xbcaee4,0.65);
    }
    cone(g,0.16,0.3,-1.35,0.15,0.9,0x4fbf72,6).userData.noTex=true;
    cone(g,0.14,0.26,1.32,0.13,-0.75,0x37b58a,6).userData.noTex=true;
    sph(g,0.08,-1.28,0.3,0.98,0xff8fb8,0.9);
  }else if(b.type==="cannon"){
    platform(g,t,0xcbb8e8);
    cyl(g,0.8,0.98,0.72,0,0.66,0,0x8a76b8,12);
    cyl(g,0.86,0.86,0.16,0,1.06,0,0xa68fd0,12);
    cyl(g,0.99,0.99,0.14,0,0.36,0,0xffc21c,12);
    var head=new THREE.Group();head.position.y=1.14;g.add(head);b.head=head;
    sph(head,0.54,0,0.14,0,0x5c4a86,0.86);
    var barrel=cyl(head,0.21,0.3,1.25,0,0.34,0.58,0x33334d,12);
    barrel.rotation.x=Math.PI/2-0.26;
    var muzzle=cyl(head,0.3,0.3,0.26,0,0.5,1.14,0xffc21c,12);
    muzzle.rotation.x=Math.PI/2-0.26;
    var bore=cyl(head,0.19,0.19,0.05,0,0.55,1.28,0x1c1c2e,12);
    bore.rotation.x=Math.PI/2-0.26;
    crystal(head,0.19,0,0.8,-0.22,acc);
    var wh1=cyl(g,0.37,0.37,0.15,-0.86,0.42,0.28,0x6b4a2f,12);wh1.rotation.z=Math.PI/2;
    var wh2=cyl(g,0.37,0.37,0.15,0.86,0.42,0.28,0x6b4a2f,12);wh2.rotation.z=Math.PI/2;
    sph(g,0.13,-0.95,0.42,0.28,0xffc21c,1);sph(g,0.13,0.95,0.42,0.28,0xffc21c,1);
    sph(g,0.21,-0.64,0.48,0.74,0x33334d,1);sph(g,0.21,-0.26,0.48,0.8,0x33334d,1);
    sph(g,0.21,-0.45,0.82,0.77,0x45455e,1);
    box(g,0.62,0.1,0.5,-0.45,0.34,0.77,0x8a5a33);
    if(lv>=3)crystal(g,0.24,-0.72,0.72,0.68,acc);
  }else if(b.type==="tower"){
    platform(g,t,0xcbb8e8);
    cyl(g,0.64,0.9,2.2,0,1.4,0,0x9a86b8,12);
    cyl(g,0.93,0.93,0.16,0,0.42,0,0xffc21c,12);
    cyl(g,0.78,0.68,0.3,0,2.62,0,0x7a5fa8,12);
    cyl(g,0.84,0.84,0.12,0,2.82,0,0xa68fd0,12);
    for(var i=0;i<7;i++){var a=i/7*Math.PI*2;
      box(g,0.22,0.36,0.22,Math.cos(a)*0.7,3.02,Math.sin(a)*0.7,0x7a5fa8);}
    b.crystal=crystal(g,0.42,0,3.62,0,0x19d3c5);
    var tRing=new THREE.Mesh(new THREE.TorusGeometry(0.55,0.05,8,24),mat(0xffc21c,0.32,0.65));
    tRing.rotation.x=Math.PI/2;tRing.position.y=3.28;tRing.castShadow=true;g.add(tRing);
    winFrame(g,0,1.85,0.72,0.36,0.52);
    winFrame(g,0.55,1.25,0.55,0.3,0.42,-0.7);
    doorFrame(g,0,0.78,0.84,0.52,0.92);
    banner(g,0.66,2.25,0.52,0x19a79b);
    var tGlow=glowSprite(0x19d3c5,2.5,0.45);tGlow.position.set(0,3.62,0);g.add(tGlow);
    if(lv>=2)crystal(g,0.2,0.78,1.7,0.42,acc);
  }else if(b.type==="thunder"){
    platform(g,t,0xd9c6ff);
    cyl(g,0.68,0.94,1.9,0,1.25,0,0x6e5488,12);
    cyl(g,0.96,0.96,0.16,0,0.42,0,0xffc21c,12);
    cyl(g,0.8,0.7,0.3,0,2.32,0,0x4a3a6b,12);
    /* copper coils */
    [0.85,1.35,1.85].forEach(function(cy){
      var coil=new THREE.Mesh(new THREE.TorusGeometry(0.8-(cy-0.85)*0.12,0.07,8,24),mat(0xd97a2e,0.35,0.7));
      coil.rotation.x=Math.PI/2;coil.position.y=cy;coil.castShadow=true;g.add(coil);
    });
    cyl(g,0.09,0.13,0.85,0,2.85,0,0x9aa4b8,8);
    var orb2=sph(g,0.46,0,3.55,0,0xffd21c,1);
    orb2.material=mat(0xffd21c,0.2,0.1,0xffb300);
    b.crystal=crystal(g,0.3,0,3.55,0,0xfff3b0);
    [[-0.62,-0.62],[0.62,-0.62],[0.62,0.62],[-0.62,0.62]].forEach(function(pp){
      cyl(g,0.03,0.05,0.95,pp[0],2.75,pp[1],0x9aa4b8,6);
      sph(g,0.09,pp[0],3.26,pp[1],0xffd21c,1);
    });
    winFrame(g,0,1.6,0.76,0.34,0.48);
    doorFrame(g,0,0.78,0.88,0.52,0.92);
    banner(g,0.7,2.0,0.5,0xffc21c);
    var thGlow=glowSprite(0xffd21c,2.9,0.55);thGlow.position.set(0,3.55,0);g.add(thGlow);
    if(lv>=2)crystal(g,0.2,-0.8,1.6,0.42,acc);
  }else if(b.type==="wall"){
    box(g,1.08,0.08,1.08,0,0.04,0,0x35265a);
    box(g,1.0,0.1,1.0,0,0.05,0,0x4a3a6b);
    box(g,0.96,0.8,0.96,0,0.46,0,lv>=3?0x8a76c0:0xbcaee4);
    box(g,1.04,0.17,1.04,0,0.94,0,0x8a76b8);
    box(g,1.07,0.06,1.07,0,1.05,0,0xd9c6ff); /* sunlit top edge */
    box(g,1.0,0.07,1.0,0,0.8,0,0xffc21c);
    [[-0.33,-0.33],[0.33,-0.33],[0.33,0.33],[-0.33,0.33]].forEach(function(cp){
      box(g,0.28,0.26,0.28,cp[0],1.14,cp[1],0x8a76b8);
      sph(g,0.07,cp[0],1.31,cp[1],0xffd76e,1);
    });
    if(lv>=2)crystal(g,0.16,0,1.36,0,acc);
    if(lv>=4)box(g,1.0,0.22,1.0,0,0.62,0,0xffc21c);
    if(lv>=5){box(g,1.08,0.09,1.08,0,1.02,0,0xffd21c);crystal(g,0.2,0,1.5,0,0xff4fa3);}
  }else if(b.type==="hut"){
    platform(g,t,0xe8d8ae);
    box(g,1.38,1.04,1.28,0,0.82,0,0xf0dcc0);
    cornerBeams(g,1.38,1.28,0.3,1.04);
    box(g,1.46,0.13,1.36,0,1.38,0,0x6b4a2f);
    hipRoof(g,1.86,0.88,1.76,0,1.88,0,0x1f8a7d,0x14665c);
    doorFrame(g,-0.24,0.74,0.65,0.54,0.86);
    winFrame(g,0.42,0.98,0.65,0.42,0.46);
    box(g,0.52,0.14,0.2,0.42,0.66,0.72,0x8a5a33);
    sph(g,0.11,0.28,0.8,0.74,0xff8fb8,0.85);sph(g,0.1,0.44,0.82,0.76,0xfff3b0,0.85);
    sph(g,0.1,0.58,0.8,0.74,0xff6fae,0.85);
    var hm=box(g,0.09,0.72,0.09,-0.8,1.3,0.42,0x8a5a33);hm.rotation.z=0.5;
    box(g,0.44,0.21,0.21,-0.98,1.62,0.42,0x9aa4b8);
    chimney(g,0.5,1.98,-0.34,b);
    sph(g,0.22,0.72,0.44,0.6,0xffa8c8,0.8);sph(g,0.17,-0.66,0.4,0.64,0xfff3b0,0.8);
    sph(g,0.3,-0.72,0.42,-0.55,0x37b58a,0.75);
  }else if(b.type==="lab"){
    platform(g,t,0xd9f2ec);
    box(g,1.5,1.15,1.35,0,0.88,0,0x2a7a8f);
    cornerBeams(g,1.5,1.35,0.3,1.15);
    hipRoof(g,1.9,0.8,1.75,0,1.86,0,0x19a79b,0x14665c);
    doorFrame(g,-0.32,0.76,0.68,0.52,0.9);
    var flask=sph(g,0.34,0.42,1.05,0.62,0x7bf0e2,1.05);flask.material=mat(0x7bf0e2,0.15,0,0x19d3c5);
    cyl(g,0.09,0.13,0.4,0.42,1.5,0.62,0xdfe6f2,8);
    for(var lbi=0;lbi<4;lbi++){
      var lb=sph(g,0.055+lbi*0.014,0.42+(lbi%2?0.09:-0.08),0.92+lbi*0.13,0.72,0xeaffff,1);
      lb.material=new THREE.MeshBasicMaterial({color:0xeaffff,transparent:true,opacity:0.85});
      lb.name="aBubble";lb.userData={x:lb.position.x,y:0.88,z:0.72,ph:lbi*1.7,amp:0.5};
      lb.castShadow=false;
    }
    var flaskGlow=glowSprite(0x7bf0e2,1.6,0.5);flaskGlow.position.set(0.42,1.1,0.68);g.add(flaskGlow);
    b.crystal=crystal(g,0.26,0,2.62,0,0x19f0e0);
    sph(g,0.13,-0.62,1.7,0.4,0x7bf0e2,1);sph(g,0.1,0.66,1.95,-0.3,0xff8fd0,1);
    flagPole(g,0.8,0.25,-0.7,0x19d3c5,b);
  }else if(b.type==="spellForge"){
    platform(g,t,0xe8d9f7);
    cyl(g,0.72,0.9,0.85,0,0.72,0,0x4a3a6b,12);
    cyl(g,0.8,0.8,0.16,0,1.18,0,0xffc21c,12);
    var brew=sph(g,0.58,0,1.3,0,0x9b5de5,0.62);brew.material=mat(0x9b5de5,0.2,0,0x7b2e8f);
    b.crystal=crystal(g,0.3,0,2.15,0,0xff4fa3);
    var spoon=cyl(g,0.045,0.045,1.15,0.5,1.75,0.2,0x8a5a33,7);spoon.rotation.z=0.55;
    var swirl=new THREE.Group();swirl.position.set(0,1.62,0);swirl.name="aSwirl";g.add(swirl);b.swirl=swirl;
    var swirlRing=new THREE.Mesh(new THREE.TorusGeometry(0.52,0.045,8,28),mat(0xff8fd0,0.3,0,0xff4fa3));
    swirlRing.rotation.x=Math.PI/2.25;swirl.add(swirlRing);
    [[0.52,0,0xff8fd0],[-0.3,0.42,0x7bf0e2],[-0.35,-0.38,0xffe97a]].forEach(function(sp2){
      var sb2=sph(swirl,0.11,sp2[0],0.06,sp2[1],sp2[2],1);
      sb2.material=mat(sp2[2],0.25,0,sp2[2]);sb2.castShadow=false;
    });
    [[-0.45,1.85,0.3,0.14,0xff8fd0],[0.3,2.05,-0.4,0.11,0x7bf0e2],[-0.2,2.2,-0.2,0.09,0xffe97a]].forEach(function(bp,bi2){
      var fb=sph(g,bp[3],bp[0],bp[1],bp[2],bp[4],1);
      fb.material=mat(bp[4],0.25,0,bp[4]);fb.name="aBubble";
      fb.userData={x:bp[0],y:bp[1],z:bp[2],ph:bi2*2.1,amp:0.14,orbit:0.12};
      fb.castShadow=false;
    });
    b.flame=cone(g,0.3,0.7,0,0.42,0.78,0xff8a3c,8);b.flame.material=mat(0xff8a3c,0.4,0,0xff6b1a);
    var fGlow2=glowSprite(0x9b5de5,2.6,0.5);fGlow2.position.set(0,1.5,0);g.add(fGlow2);
    flagPole(g,-0.8,0.25,-0.7,0x9b5de5,b);
  }else if(b.type==="guildHall"){
    platform(g,t,0xd9f2e4);
    box(g,2.5,1.25,1.55,0,0.92,0,0xf0dcc0);
    cornerBeams(g,2.5,1.55,0.3,1.25);
    box(g,2.62,0.14,1.67,0,1.58,0,0x6b4a2f);
    hipRoof(g,3.05,0.95,2.1,0,2.12,0,0x0da271,0x07714e);
    doorFrame(g,0,0.82,0.79,0.66,1.0);
    winFrame(g,-0.85,1.08,0.79,0.42,0.5);
    winFrame(g,0.85,1.08,0.79,0.42,0.5);
    banner(g,-1.28,1.75,0.72,0x0da271);banner(g,1.28,1.75,0.72,0xffc21c);
    /* guild shield crest over the door */
    var shield=box(g,0.62,0.72,0.1,0,1.95,0.86,0x19d3c5);shield.rotation.x=0.06;
    crystal(g,0.2,0,1.98,0.95,0xffd21c);
    b.crystal=crystal(g,0.3,0,3.05,0,0x2ee6a8);
    flagPole(g,-1.35,0.25,-0.75,0x2ee6a8,b);
    flagPole(g,1.35,0.25,-0.75,0xffc21c,b);
    sph(g,0.2,-1.15,0.45,0.72,0xffa8c8,0.8);sph(g,0.17,1.15,0.45,0.72,0xfff3b0,0.8);
    coinPile(g,-1.05,0.62,0.24);
    /* guild guard standing watch by the door */
    var guard=troopMesh("knight");
    guard.scale.multiplyScalar(0.52);
    guard.position.set(0.95,0.3,1.02);guard.rotation.y=0.45;guard.name="aGuard";
    guard.traverse(function(o){o.userData.noTex=true;});
    mergeStatic(guard,[guard.userData.armL,guard.userData.armR,guard.userData.headG,
      guard.userData.hairBack,guard.userData.cape,guard.userData.shadow],{strength:0.55});
    g.add(guard);b.guard=guard;
    if(lv>=3){crystal(g,0.22,-1.2,2.35,0,0xff8fd0);crystal(g,0.22,1.2,2.35,0,0x19d3c5);}
  }else if(b.type==="mortar"){
    platform(g,t,0xf7d9e8);
    cyl(g,0.78,0.95,0.6,0,0.6,0,0x8a5a7a,12);
    cyl(g,0.86,0.86,0.15,0,0.95,0,0xffc21c,12);
    var mhead=new THREE.Group();mhead.position.y=1.02;g.add(mhead);b.head=mhead;
    sph(mhead,0.5,0,0.1,0,0x6e4460,0.85);
    var tube=cyl(mhead,0.3,0.38,1.05,0,0.5,0.22,0x33334d,12);tube.rotation.x=0.62;
    var lip=cyl(mhead,0.4,0.4,0.2,0,0.88,0.52,0xff8fb8,12);lip.rotation.x=0.62;
    sph(g,0.24,-0.66,0.52,0.7,0xff8fb8,1);sph(g,0.24,-0.2,0.52,0.78,0xffa8c8,1);sph(g,0.22,-0.44,0.9,0.74,0xffc2da,1);
    crystal(mhead,0.16,0,0.62,-0.3,0xff4fa3);
    if(lv>=3)crystal(g,0.2,0.72,0.7,0.6,acc);
  }else if(b.type==="skyCannon"){
    platform(g,t,0xd9ecf7);
    cyl(g,0.62,0.9,1.5,0,1.05,0,0x5a7ab8,12);
    cyl(g,0.92,0.92,0.15,0,0.4,0,0xffc21c,12);
    cyl(g,0.72,0.64,0.26,0,1.9,0,0x3a5a8f,12);
    var shead=new THREE.Group();shead.position.y=2.02;g.add(shead);b.head=shead;
    sph(shead,0.46,0,0.12,0,0x2a4a7a,0.9);
    [-0.2,0.2].forEach(function(off){
      var sb=cyl(shead,0.1,0.14,1.15,off,0.55,0.3,0x33334d,10);sb.rotation.x=0.72;
      var sm=cyl(shead,0.15,0.15,0.18,off,0.92,0.68,0xffc21c,10);sm.rotation.x=0.72;
    });
    crystal(shead,0.17,0,0.72,-0.25,0x7cc6f5);
    winFrame(g,0,1.15,0.72,0.34,0.46);
    doorFrame(g,0,0.72,0.84,0.5,0.88);
    var sGlow=glowSprite(0x7cc6f5,2.2,0.4);sGlow.position.set(0,2.5,0);g.add(sGlow);
  }else if(b.type==="bomb"){
    cyl(g,0.42,0.48,0.14,0,0.07,0,0x6e5a92,14);
    sph(g,0.34,0,0.4,0,0x33334d,0.95);
    cyl(g,0.1,0.13,0.18,0,0.74,0,0x8a5a33,8);
    b.flame=cone(g,0.09,0.3,0.08,0.95,0,0xffd21c,7);b.flame.material=mat(0xffd21c,0.4,0,0xffb300);
    sph(g,0.1,-0.18,0.55,0.26,0xff8fb8,1);sph(g,0.08,0.22,0.42,0.24,0xffa8c8,1);
    box(g,0.5,0.09,0.09,0,0.2,0.4,0xf0442e);
  }else if(b.type==="spring"){
    box(g,0.86,0.12,0.86,0,0.06,0,0x6b4a2f);
    for(var spr=0;spr<3;spr++){
      var coil2=new THREE.Mesh(new THREE.TorusGeometry(0.3-spr*0.04,0.05,8,18),mat(0x9aa4b8,0.35,0.7));
      coil2.rotation.x=Math.PI/2;coil2.position.y=0.2+spr*0.16;coil2.castShadow=true;g.add(coil2);
    }
    box(g,0.8,0.12,0.8,0,0.66,0,0xf0442e);
    box(g,0.62,0.06,0.62,0,0.74,0,0xffc21c);
    crystal(g,0.12,0,0.95,0,0x19d3c5);
  }else if(b.type==="crystalTrap"){
    cyl(g,0.44,0.5,0.14,0,0.07,0,0x4a3a6b,8);
    b.crystal=crystal(g,0.34,0,0.55,0,0x9b5de5);
    crystal(g,0.18,-0.32,0.35,0.2,0xff4fa3);
    crystal(g,0.15,0.34,0.3,-0.16,0x19d3c5);
    var cGlow=glowSprite(0x9b5de5,1.7,0.55);cGlow.position.set(0,0.6,0);g.add(cGlow);
  }else if(b.type==="petalTower"){
    platform(g,t,0xf7d9e8);
    cyl(g,0.66,0.94,2.0,0,1.3,0,0x8a5a7a,12);
    cyl(g,0.96,0.96,0.16,0,0.42,0,0xffc21c,12);
    cyl(g,0.8,0.68,0.3,0,2.42,0,0x6e4460,12);
    cyl(g,0.86,0.86,0.12,0,2.62,0,0xff8fb8,12);
    var phead=new THREE.Group();phead.position.y=2.68;g.add(phead);b.head=phead;
    sph(phead,0.4,0,0.3,0,0xffd21c,0.95);
    for(var pi=0;pi<6;pi++){
      var pa=pi/6*Math.PI*2;
      var petal=sph(phead,0.34,Math.cos(pa)*0.55,0.34,Math.sin(pa)*0.55,pi%2?0xff8fb8:0xffa8c8,0.62);
      petal.rotation.y=-pa;
    }
    b.crystal=crystal(phead,0.3,0,0.78,0,0xff4fa3);
    var pGlow=glowSprite(0xff8fb8,2.8,0.5);pGlow.position.set(0,3.35,0);g.add(pGlow);
    winFrame(g,0,1.7,0.72,0.34,0.48);
    doorFrame(g,0,0.78,0.86,0.52,0.92);
    banner(g,0.68,2.05,0.5,0xff4fa3);
    sph(g,0.2,-0.72,0.46,0.66,0xffc2da,0.8);sph(g,0.17,0.74,0.42,0.6,0xff8fb8,0.8);
    if(lv>=3)crystal(g,0.2,-0.8,1.6,0.4,acc);
  }else if(b.type==="frostTower"){
    platform(g,t,0xd9f4ff);
    cyl(g,0.68,0.94,1.95,0,1.28,0,0x6fa8d8,12);
    cyl(g,0.96,0.96,0.16,0,0.42,0,0xe8fbff,12);
    cyl(g,0.82,0.7,0.3,0,2.38,0,0x3a7ab8,12);
    [0.82,1.3,1.78].forEach(function(cy,i){
      var frostRing=new THREE.Mesh(new THREE.TorusGeometry(0.84-i*0.08,0.055,8,26),mat(0xbdf3ff,0.24,0.25));
      frostRing.rotation.x=Math.PI/2;frostRing.position.y=cy;frostRing.castShadow=true;g.add(frostRing);
    });
    var fhead=new THREE.Group();fhead.position.y=2.52;g.add(fhead);b.head=fhead;
    sph(fhead,0.48,0,0.16,0,0x9fdcff,0.92);
    b.crystal=crystal(fhead,0.42,0,0.82,0,0x7ce8ff);
    crystal(fhead,0.22,-0.52,0.48,0.18,0xbdf3ff);
    crystal(fhead,0.22,0.52,0.48,0.18,0x19d3c5);
    var frostGlow=glowSprite(0x7ce8ff,3.0,0.5);frostGlow.position.set(0,3.35,0);g.add(frostGlow);
    winFrame(g,0,1.62,0.74,0.34,0.48);
    doorFrame(g,0,0.78,0.86,0.52,0.92);
    banner(g,0.68,2.0,0.5,0x7ce8ff);
    sph(g,0.24,-0.72,0.48,0.68,0xe8fbff,0.72);sph(g,0.19,0.74,0.44,0.62,0xbdf3ff,0.72);
    if(lv>=3)crystal(g,0.2,-0.8,1.55,-0.35,acc);
  }else if(b.type==="crystalVault"){
    platform(g,t,0xe8d8ae);
    box(g,1.62,1.35,1.5,0,0.98,0,0x6e5488);
    cornerBeams(g,1.62,1.5,0.3,1.35);
    box(g,1.78,0.18,1.66,0,1.72,0,0xffc21c);
    hipRoof(g,1.95,0.72,1.82,0,2.16,0,0x7b4fd0,0x4a2c8a);
    cyl(g,0.52,0.52,0.18,0,1.02,0.79,0xffc21c,24).rotation.x=Math.PI/2;
    cyl(g,0.4,0.4,0.22,0,1.02,0.84,0x9b5de5,24).rotation.x=Math.PI/2;
    crystal(g,0.2,0,1.02,1.02,0xffd21c);
    [[-0.62,0.62],[0.62,0.62],[-0.62,-0.62],[0.62,-0.62]].forEach(function(pp){
      sph(g,0.1,pp[0],1.62,pp[1],0xffd76e,1);
    });
    b.crystal=crystal(g,0.3,0,2.88,0,0x19d3c5);
    coinPile(g,0.72,0.68,0.32);coinPile(g,-0.74,0.58,0.26);
    sph(g,0.2,-0.7,0.5,-0.62,0xff8fd0,0.9);sph(g,0.17,0.72,0.46,-0.6,0x7bf0e2,0.9);
    var vaultGlow=glowSprite(0xffd21c,2.7,0.38);vaultGlow.position.set(0,1.55,0.45);g.add(vaultGlow);
  }else if(b.type==="skyMine"){
    cyl(g,0.4,0.48,0.13,0,0.07,0,0x5a7ab8,14);
    cyl(g,0.035,0.035,0.72,0,0.48,0,0x9aa4b8,7);
    sph(g,0.36,0,1.08,0,0x33334d,0.95);
    for(var smi=0;smi<8;smi++){
      var sma=smi/8*Math.PI*2;
      var spike=cone(g,0.09,0.34,Math.cos(sma)*0.42,1.08,Math.sin(sma)*0.42,0x7cc6f5,7);
      spike.rotation.z=-Math.PI/2;spike.rotation.y=-sma;
    }
    crystal(g,0.16,0,1.48,0,0xff4fa3);
    sph(g,0.1,-0.18,1.22,0.3,0xffd21c,1);
    box(g,0.52,0.09,0.09,0,0.86,0.34,0xf0442e);
    var mineGlow=glowSprite(0x7cc6f5,1.8,0.45);mineGlow.position.set(0,1.1,0);g.add(mineGlow);
  }else if(b.type==="windFan"){
    platform(g,t,0xd9f4ff);
    cyl(g,0.6,0.92,1.7,0,1.15,0,0x7ab8d8,12);
    cyl(g,0.94,0.94,0.16,0,0.42,0,0xe8fbff,12);
    cyl(g,0.74,0.64,0.28,0,2.12,0,0x3a7ab8,12);
    var whead=new THREE.Group();whead.position.y=2.62;g.add(whead);b.head=whead;
    var fanRing=new THREE.Mesh(new THREE.TorusGeometry(0.78,0.09,10,28),mat(0x3a7ab8,0.4,0.4));
    fanRing.position.z=0.34;fanRing.castShadow=true;whead.add(fanRing);
    var fanSpin=new THREE.Group();fanSpin.position.z=0.34;whead.add(fanSpin);b.spin=fanSpin;
    for(var wfi=0;wfi<5;wfi++){
      var wfa=wfi/5*Math.PI*2;
      var blade=sph(fanSpin,0.34,Math.cos(wfa)*0.44,Math.sin(wfa)*0.44,0,wfi%2?0xbdf3ff:0x7ce8ff,0.55);
      blade.scale.x=0.55;blade.rotation.z=wfa+0.7;
    }
    sph(whead,0.24,0,0,0.42,0xffc21c,1);
    crystal(whead,0.16,0,0,0.62,0x19d3c5);
    sph(whead,0.34,0,0,-0.18,0x5a9ac8,0.9);
    var tailFin=box(whead,0.08,0.7,0.55,0,0.28,-0.62,0xff8fb8);tailFin.rotation.x=0.2;
    winFrame(g,0,1.45,0.7,0.34,0.46);
    doorFrame(g,0,0.74,0.84,0.5,0.88);
    banner(g,0.66,1.85,0.48,0x7ce8ff);
    var wGlow=glowSprite(0x7ce8ff,2.6,0.42);wGlow.position.set(0,2.7,0.4);g.add(wGlow);
    if(lv>=3)crystal(g,0.2,-0.78,1.5,0.4,acc);
  }else if(b.type==="hiddenSpike"){
    contactShadow(g,1.9,1.9);
    cyl(g,0.92,1.05,0.3,0,0.15,0,0x6e5a92,10);
    cyl(g,0.78,0.92,0.24,0,0.4,0,0x8a76b8,10);
    for(var hsi=0;hsi<7;hsi++){
      var hsa=hsi/7*Math.PI*2;
      sph(g,0.16,Math.cos(hsa)*0.8,0.34,Math.sin(hsa)*0.8,hsi%2?0x37b58a:0x2fa67e,0.7);
    }
    sph(g,0.09,0.62,0.5,0.5,0xff8fb8,0.9);sph(g,0.08,-0.58,0.48,0.55,0xfff3b0,0.9);
    sph(g,0.08,0.2,0.5,-0.72,0xffa8c8,0.9);
    var hsHead=new THREE.Group();hsHead.position.y=0.42;g.add(hsHead);b.head=hsHead;
    cyl(hsHead,0.34,0.52,0.75,0,0.36,0,0x5c4a86,9);
    var hsRing=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.06,8,22),mat(0xffc21c,0.32,0.65));
    hsRing.rotation.x=Math.PI/2;hsRing.position.y=0.72;hsRing.castShadow=true;hsHead.add(hsRing);
    b.crystal=crystal(hsHead,0.46,0,1.35,0,0xb07fe8);
    crystal(hsHead,0.2,-0.42,0.95,0.2,0xff4fa3);
    crystal(hsHead,0.18,0.44,0.9,-0.15,0x19d3c5);
    var hsGlow=glowSprite(0xb07fe8,2.4,0.5);hsGlow.position.set(0,1.75,0);g.add(hsGlow);
    if(lv>=3)crystal(g,0.18,0.82,0.62,-0.5,acc);
  }else if(b.type==="boomTower"){
    platform(g,t,0xf7e3d9);
    cyl(g,0.7,0.95,1.55,0,1.08,0,0xc25a3a,12);
    cyl(g,0.97,0.97,0.16,0,0.42,0,0xffc21c,12);
    [0.78,1.18,1.58].forEach(function(by){
      var bRing=new THREE.Mesh(new THREE.TorusGeometry(0.8-(by-0.78)*0.1,0.05,8,24),mat(0x33334d,0.5));
      bRing.rotation.x=Math.PI/2;bRing.position.y=by;bRing.castShadow=true;g.add(bRing);
    });
    cyl(g,0.8,0.68,0.28,0,2.0,0,0x8a3a22,12);
    var bhead=new THREE.Group();bhead.position.y=2.14;g.add(bhead);b.head=bhead;
    sph(bhead,0.52,0,0.3,0,0x33334d,0.95);
    cyl(bhead,0.14,0.18,0.24,0,0.82,0,0x8a5a33,9);
    b.flame=cone(bhead,0.13,0.42,0.1,1.12,0,0xffd21c,8);b.flame.material=mat(0xffd21c,0.4,0,0xffb300);
    sph(bhead,0.13,-0.3,0.48,0.4,0xff8fb8,1);sph(bhead,0.11,0.34,0.34,0.38,0xffa8c8,1);
    box(bhead,0.72,0.12,0.1,0,0.16,0.48,0xf0442e);
    sph(g,0.26,-0.7,0.56,0.68,0x33334d,1);sph(g,0.22,0.72,0.5,0.62,0x45455e,1);
    sph(g,0.09,-0.78,0.72,0.82,0xff8fb8,1);
    winFrame(g,0,1.3,0.74,0.34,0.46);
    doorFrame(g,0,0.74,0.86,0.5,0.88);
    banner(g,0.68,1.7,0.5,0xf0442e);
    if(lv>=3)crystal(g,0.2,-0.8,1.45,-0.4,acc);
  }else if(b.type==="crossbow"){
    platform(g,t,0xe8d8ae);
    cyl(g,0.66,0.94,1.85,0,1.22,0,0x8a6a4a,12);
    cyl(g,0.96,0.96,0.16,0,0.42,0,0xffc21c,12);
    cyl(g,0.82,0.7,0.3,0,2.28,0,0x6b4a2f,12);
    cyl(g,0.88,0.88,0.12,0,2.48,0,0xa68fd0,12);
    for(var cbi=0;cbi<6;cbi++){var cba=cbi/6*Math.PI*2;
      box(g,0.2,0.32,0.2,Math.cos(cba)*0.74,2.66,Math.sin(cba)*0.74,0x6b4a2f);}
    var cbHead=new THREE.Group();cbHead.position.y=2.86;g.add(cbHead);b.head=cbHead;
    box(cbHead,0.34,0.34,1.15,0,0.12,0.18,0x8a5a33);
    var cbArmL=box(cbHead,1.05,0.13,0.16,-0.62,0.2,0.62,0x6b4a2f);cbArmL.rotation.y=0.5;
    var cbArmR=box(cbHead,1.05,0.13,0.16,0.62,0.2,0.62,0x6b4a2f);cbArmR.rotation.y=-0.5;
    box(cbHead,0.07,0.07,1.3,0,0.3,0.55,0xdfe6f2);
    cone(cbHead,0.13,0.34,0,0.3,1.32,0x19d3c5,8).rotation.x=Math.PI/2;
    b.crystal=crystal(cbHead,0.22,0,0.62,-0.3,0x19d3c5);
    sph(cbHead,0.3,0,-0.08,-0.25,0x5c4a86,0.9);
    winFrame(g,0,1.55,0.72,0.34,0.48);
    doorFrame(g,0,0.76,0.86,0.52,0.9);
    banner(g,0.68,1.95,0.5,0xffc21c);
    var cbGlow=glowSprite(0x19d3c5,2.3,0.4);cbGlow.position.set(0,3.3,0.3);g.add(cbGlow);
    if(lv>=3)crystal(g,0.2,-0.8,1.6,0.4,acc);
  }else if(b.type==="inferno"){
    platform(g,t,0x3a2a4a);
    cyl(g,0.68,0.96,1.95,0,1.28,0,0x4a3a5e,12);
    cyl(g,0.98,0.98,0.16,0,0.42,0,0xff8a3c,12);
    [0.85,1.35,1.85].forEach(function(iy,i){
      var iRing=new THREE.Mesh(new THREE.TorusGeometry(0.84-i*0.08,0.055,8,26),mat(0xff6b1a,0.35,0.3,0xc21807));
      iRing.rotation.x=Math.PI/2;iRing.position.y=iy;iRing.castShadow=true;g.add(iRing);
    });
    cyl(g,0.82,0.7,0.3,0,2.38,0,0x2a1c40,12);
    var iHead=new THREE.Group();iHead.position.y=2.52;g.add(iHead);b.head=iHead;
    sph(iHead,0.48,0,0.18,0,0x33334d,0.92);
    b.crystal=crystal(iHead,0.44,0,0.86,0,0xff6b1a);
    crystal(iHead,0.22,-0.54,0.5,0.18,0xffd21c);
    crystal(iHead,0.22,0.54,0.5,0.18,0xf0442e);
    b.flame=cone(iHead,0.3,0.85,0,0.45,0.42,0xff8a3c,9);b.flame.material=mat(0xff8a3c,0.4,0,0xff6b1a);
    var iGlow=glowSprite(0xff8a3c,3.2,0.55);iGlow.position.set(0,3.4,0.2);g.add(iGlow);
    winFrame(g,0,1.6,0.74,0.34,0.48);
    doorFrame(g,0,0.78,0.88,0.52,0.92);
    banner(g,0.68,2.0,0.5,0xff6b1a);
    sph(g,0.2,-0.74,0.46,0.66,0x55506e,0.8);sph(g,0.16,0.76,0.42,0.6,0xff8a5c,0.8);
    if(lv>=3)crystal(g,0.2,-0.8,1.55,-0.35,acc);
  }else if(b.type==="petalScatter"){
    platform(g,t,0xf7d9e8);
    cyl(g,0.72,0.97,1.5,0,1.05,0,0xa85a8a,12);
    cyl(g,0.99,0.99,0.16,0,0.42,0,0xffc21c,12);
    cyl(g,0.84,0.72,0.28,0,1.94,0,0x7a3a62,12);
    var psHead=new THREE.Group();psHead.position.y=2.08;g.add(psHead);b.head=psHead;
    sph(psHead,0.52,0,0.18,0,0x8a446e,0.9);
    [-0.34,0,0.34].forEach(function(off,i){
      var psBarrel=cyl(psHead,0.17,0.23,0.95,off,0.34,0.55,0x33334d,11);
      psBarrel.rotation.x=Math.PI/2-0.3;psBarrel.rotation.y=off*0.55;
      var psMuz=cyl(psHead,0.24,0.24,0.2,off*1.35,0.48,1.0,i===1?0xff4fa3:0xff8fb8,11);
      psMuz.rotation.x=Math.PI/2-0.3;psMuz.rotation.y=off*0.55;
    });
    for(var psi=0;psi<6;psi++){
      var psa=psi/6*Math.PI*2;
      sph(psHead,0.2,Math.cos(psa)*0.5,0.62,Math.sin(psa)*0.5-0.1,psi%2?0xff8fb8:0xffa8c8,0.6);
    }
    b.crystal=crystal(psHead,0.26,0,0.85,-0.15,0xff4fa3);
    sph(g,0.24,-0.68,0.52,0.7,0xff8fb8,1);sph(g,0.2,0.7,0.48,0.66,0xffc2da,1);
    winFrame(g,0,1.25,0.76,0.34,0.46);
    doorFrame(g,0,0.74,0.88,0.5,0.88);
    banner(g,0.7,1.65,0.5,0xff4fa3);
    var psGlow=glowSprite(0xff8fb8,2.7,0.48);psGlow.position.set(0,2.9,0.3);g.add(psGlow);
    if(lv>=3)crystal(g,0.2,-0.82,1.4,-0.4,acc);
  }else if(b.type==="spellTotem"){
    platform(g,t,0xe8d9f7);
    cyl(g,0.78,0.95,0.5,0,0.55,0,0x6e5488,12);
    cyl(g,0.42,0.55,2.3,0,1.85,0,0x8a5a33,10);
    [1.15,1.75,2.35].forEach(function(ty,i){
      var tRing2=new THREE.Mesh(new THREE.TorusGeometry(0.5-i*0.04,0.06,8,24),mat(0xffc21c,0.35,0.6));
      tRing2.rotation.x=Math.PI/2;tRing2.position.y=ty;tRing2.castShadow=true;g.add(tRing2);
      sph(g,0.17,Math.cos(i*2.2)*0.52,ty,Math.sin(i*2.2)*0.52,[0xff4fa3,0x19d3c5,0x9b5de5][i],1);
    });
    sph(g,0.4,0,2.15,0.34,0xa86a42,1.05);
    sph(g,0.07,-0.14,2.24,0.68,0x19f0e0,1);sph(g,0.07,0.14,2.24,0.68,0x19f0e0,1);
    cone(g,0.14,0.4,-0.36,2.62,0,0x6b4a2f,7);cone(g,0.14,0.4,0.36,2.62,0,0x6b4a2f,7);
    var stHead=new THREE.Group();stHead.position.y=3.0;g.add(stHead);b.head=stHead;
    var totemCol=defMode(b)==="poison"?0x2ee6a8:0x7ce8ff;
    b.crystal=crystal(stHead,0.42,0,0.55,0,totemCol);
    var stRing=new THREE.Mesh(new THREE.TorusGeometry(0.58,0.05,8,26),mat(0xffc21c,0.32,0.65));
    stRing.rotation.x=Math.PI/2.3;stRing.position.y=0.42;stRing.castShadow=true;stHead.add(stRing);
    crystal(stHead,0.18,-0.55,0.2,0.15,0xff8fd0);
    crystal(stHead,0.18,0.55,0.2,0.15,0x9b5de5);
    banner(g,-0.72,1.6,0.55,0x9b5de5);banner(g,0.72,1.6,0.55,0x19d3c5);
    var stGlow=glowSprite(totemCol,3.0,0.5);stGlow.position.set(0,3.6,0);g.add(stGlow);
    if(lv>=3)crystal(g,0.2,0.8,0.85,-0.5,acc);
  }else if(b.type==="skyEagle"){
    contactShadow(g,3.1,3.1);
    box(g,2.9,0.24,2.9,0,0.12,0,0x8a76b8);
    box(g,2.55,0.24,2.55,0,0.34,0,0xa68fd0);
    cyl(g,0.95,1.25,1.15,0,1.0,0,0x8a5a33,11);
    cyl(g,1.28,1.05,0.42,0,1.78,0,0xa86a42,13);
    for(var sei=0;sei<11;sei++){
      var sea=sei/11*Math.PI*2;
      var twig=cyl(g,0.05,0.07,0.85,Math.cos(sea)*1.18,2.05,Math.sin(sea)*1.18,0x6b4a2f,6);
      twig.rotation.z=Math.cos(sea)*0.55;twig.rotation.x=-Math.sin(sea)*0.55;
    }
    [[-1.2,-1.2],[1.2,-1.2],[1.2,1.2],[-1.2,1.2]].forEach(function(pp){
      cyl(g,0.11,0.15,1.7,pp[0],1.25,pp[1],0xd9c6ff,8);
      crystal(g,0.22,pp[0],2.35,pp[1],0xffd21c);
    });
    var eHead=new THREE.Group();eHead.position.y=2.0;g.add(eHead);b.head=eHead;
    sph(eHead,0.78,0,0.62,0,0x8a5a33,1.12);
    sph(eHead,0.56,0,0.5,0.42,0xf7f3ea,1.05);
    sph(eHead,0.5,0,1.42,0.18,0xf7f3ea,1);
    var beak=cone(eHead,0.24,0.62,0,1.32,0.72,0xffc21c,9);beak.rotation.x=Math.PI/2+0.35;
    sph(eHead,0.09,-0.22,1.58,0.55,0x241243,1);sph(eHead,0.09,0.22,1.58,0.55,0x241243,1);
    sph(eHead,0.045,-0.25,1.62,0.62,0xffffff,1);sph(eHead,0.045,0.19,1.62,0.62,0xffffff,1);
    crystal(eHead,0.2,0,2.05,0.1,0xff4fa3);
    var eSpin=new THREE.Group();eSpin.position.y=0.95;eHead.add(eSpin);b.spin=eSpin;
    [-1,1].forEach(function(side){
      var wing=sph(eSpin,0.85,side*1.05,0.12,-0.1,0xa86a42,0.42);
      wing.scale.x=1.35;wing.rotation.z=side*0.38;
      var wing2=sph(eSpin,0.6,side*1.55,-0.05,-0.28,0x8a5a33,0.4);
      wing2.scale.x=1.3;wing2.rotation.z=side*0.55;
      sph(eSpin,0.34,side*0.62,0.3,0.18,0xc98a5e,0.6);
    });
    sph(eHead,0.3,-0.42,0.02,0.55,0xffc21c,0.8);sph(eHead,0.3,0.42,0.02,0.55,0xffc21c,0.8);
    banner(g,-1.32,1.5,1.32,0xffc21c);banner(g,1.32,1.5,1.32,0xff4fa3);
    var eGlow=glowSprite(0xffd21c,4.2,0.45);eGlow.position.set(0,3.3,0.3);g.add(eGlow);
    if(lv>=2){crystal(g,0.26,-1.3,1.0,0,0x19d3c5);crystal(g,0.26,1.3,1.0,0,0xff8fd0);}
  }else if(b.type==="monolith"){
    platform(g,t,0x2a1c40);
    cyl(g,0.85,1.05,0.42,0,0.5,0,0x241243,9);
    cyl(g,0.7,0.88,0.3,0,0.85,0,0x3a2a5e,9);
    var mRing=new THREE.Mesh(new THREE.TorusGeometry(0.82,0.06,8,28),mat(0xffd21c,0.3,0.7));
    mRing.rotation.x=Math.PI/2;mRing.position.y=1.02;mRing.castShadow=true;g.add(mRing);
    var mHead=new THREE.Group();mHead.position.y=1.0;g.add(mHead);b.head=mHead;
    var obelisk=box(mHead,0.78,2.5,0.78,0,1.55,0,0x2a1040);obelisk.rotation.y=Math.PI/4;
    var obelisk2=box(mHead,0.58,2.5,0.58,0,1.55,0,0x3a1a5e);obelisk2.rotation.y=Math.PI/4;
    cone(mHead,0.55,0.8,0,3.18,0,0x2a1040,4).rotation.y=Math.PI/4;
    b.crystal=crystal(mHead,0.34,0,2.2,0.52,0xff2b6e);
    crystal(mHead,0.2,0,1.35,0.55,0xb07fe8);
    crystal(mHead,0.16,0,0.72,0.5,0x19d3c5);
    [[-0.85,1.6,0.3],[0.85,2.1,-0.25],[-0.7,2.7,-0.45],[0.75,1.1,0.5]].forEach(function(pp,i){
      crystal(mHead,0.17,pp[0],pp[1],pp[2],[0xff2b6e,0xb07fe8,0xffd21c,0x19d3c5][i]);
    });
    banner(g,-0.85,1.7,0.7,0x7b2e8f);banner(g,0.85,1.7,0.7,0xff2b6e);
    var mGlow=glowSprite(0xff2b6e,3.6,0.55);mGlow.position.set(0,3.1,0.3);g.add(mGlow);
    sph(g,0.18,-0.8,0.55,0.72,0x55506e,0.8);sph(g,0.15,0.82,0.5,0.66,0x9b5de5,0.8);
  }else if(b.type==="twinArcher"){
    platform(g,t,0xf7d9e8);
    cyl(g,0.7,0.96,1.9,0,1.25,0,0x9a86b8,12);
    cyl(g,0.98,0.98,0.16,0,0.42,0,0xffc21c,12);
    cyl(g,0.94,0.8,0.26,0,2.32,0,0x7a5fa8,12);
    cyl(g,0.98,0.98,0.12,0,2.5,0,0xcbb8e8,12);
    for(var tai=0;tai<8;tai++){var taa=tai/8*Math.PI*2;
      box(g,0.2,0.3,0.2,Math.cos(taa)*0.84,2.7,Math.sin(taa)*0.84,0x7a5fa8);}
    var taHead=new THREE.Group();taHead.position.y=2.56;g.add(taHead);b.head=taHead;
    [-0.42,0.42].forEach(function(off,ai){
      var dress=ai===0?0xff5f9e:0x19a79b, hair=ai===0?0xff8fb8:0x2a7ad8;
      cone(taHead,0.3,0.72,off,0.36,0,dress,10);
      sph(taHead,0.21,off,0.86,0,0xffe3c8,1);
      sph(taHead,0.23,off,0.95,-0.05,hair,0.82);
      sph(taHead,0.09,off-0.2,0.72,-0.08,hair,1.5);
      sph(taHead,0.09,off+0.2,0.72,-0.08,hair,1.5);
      var bow=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.035,7,18,Math.PI*1.15),mat(0x8a5a33,0.5));
      bow.position.set(off+(ai===0?-0.3:0.3),0.62,0.34);bow.rotation.z=ai===0?2.2:-2.2+Math.PI;
      bow.castShadow=true;taHead.add(bow);
      box(taHead,0.05,0.05,0.62,off+(ai===0?-0.3:0.3),0.62,0.4,0xe8d8ae);
      cone(taHead,0.07,0.2,off+(ai===0?-0.3:0.3),0.62,0.78,0xff4fa3,7).rotation.x=Math.PI/2;
      cyl(taHead,0.09,0.11,0.4,off+(ai===0?0.26:-0.26),0.5,-0.18,0x6b4a2f,8);
    });
    b.crystal=crystal(taHead,0.18,0,0.42,-0.34,0xff8fd0);
    winFrame(g,0,1.5,0.74,0.34,0.48);
    doorFrame(g,0,0.76,0.88,0.52,0.9);
    banner(g,-0.7,1.9,0.52,0xff5f9e);banner(g,0.7,1.9,0.52,0x19a79b);
    var taGlow=glowSprite(0xff8fb8,2.6,0.42);taGlow.position.set(0,3.5,0.2);g.add(taGlow);
    if(lv>=3)crystal(g,0.2,-0.82,1.5,-0.4,acc);
  }else if(b.type==="ricochet"){
    platform(g,t,0xe8d8ae);
    cyl(g,0.78,1.0,1.25,0,0.92,0,0x8a76b8,12);
    cyl(g,1.02,1.02,0.16,0,0.42,0,0xffc21c,12);
    cyl(g,0.86,0.74,0.26,0,1.66,0,0x5c4a86,12);
    var rcHead=new THREE.Group();rcHead.position.y=1.8;g.add(rcHead);b.head=rcHead;
    sph(rcHead,0.5,0,0.16,-0.1,0x5c4a86,0.92);
    var rcBarrel=cyl(rcHead,0.2,0.3,1.25,0,0.42,0.5,0x33334d,12);
    rcBarrel.rotation.x=Math.PI/2-0.32;
    var rcMuz=new THREE.Mesh(new THREE.TorusGeometry(0.26,0.07,8,20),mat(0xffc21c,0.3,0.65));
    rcMuz.position.set(0,0.62,1.08);rcMuz.rotation.x=0.32;rcMuz.castShadow=true;rcHead.add(rcMuz);
    sph(rcHead,0.24,0,0.66,1.12,0x19d3c5,1);
    [-0.62,0.62].forEach(function(off){
      var bounceRing=new THREE.Mesh(new THREE.TorusGeometry(0.3,0.045,7,20),mat(0x19d3c5,0.35,0.3,0x0a6e66));
      bounceRing.position.set(off,0.55,0.25);bounceRing.rotation.y=off>0?0.7:-0.7;
      bounceRing.castShadow=true;rcHead.add(bounceRing);
      sph(rcHead,0.13,off,0.55,0.25,0x7bf0e2,1);
    });
    b.crystal=crystal(rcHead,0.2,0,0.95,-0.42,0x19d3c5);
    sph(g,0.22,-0.72,0.5,0.68,0x33334d,1);sph(g,0.18,0.74,0.46,0.64,0x19d3c5,1);
    winFrame(g,0,1.05,0.8,0.34,0.44);
    doorFrame(g,0,0.72,0.9,0.5,0.86);
    banner(g,0.72,1.45,0.5,0x19d3c5);
    var rcGlow=glowSprite(0x19d3c5,2.7,0.45);rcGlow.position.set(0,2.7,0.4);g.add(rcGlow);
    if(lv>=3)crystal(g,0.2,0.82,1.3,-0.4,acc);
  }else if(b.type==="multiGear"){
    platform(g,t,0xe8d8ae);
    cyl(g,0.72,0.98,1.7,0,1.15,0,0x8a6a4a,12);
    cyl(g,1.0,1.0,0.16,0,0.42,0,0xffc21c,12);
    cyl(g,0.88,0.76,0.26,0,2.12,0,0x6b4a2f,12);
    var mgSpin=new THREE.Group();mgSpin.position.y=1.35;g.add(mgSpin);b.spin=mgSpin;
    [-0.92,0.92].forEach(function(off){
      var gear=cyl(mgSpin,0.52,0.52,0.16,off,0,0,0xd9a441,16);
      gear.rotation.z=Math.PI/2;
      for(var gi2=0;gi2<8;gi2++){var ga=gi2/8*Math.PI*2;
        box(mgSpin,0.14,0.2,0.2,off,Math.cos(ga)*0.58,Math.sin(ga)*0.58,0xb8862e);}
      sph(mgSpin,0.16,off,0,0,0x5c4a86,1);
    });
    var mgHead=new THREE.Group();mgHead.position.y=2.26;g.add(mgHead);b.head=mgHead;
    sph(mgHead,0.46,0,0.14,-0.08,0x6b4a2f,0.92);
    var mgBarrel=cyl(mgHead,0.17,0.26,1.1,-0.3,0.4,0.48,0x33334d,11);
    mgBarrel.rotation.x=Math.PI/2-0.28;
    cyl(mgHead,0.24,0.24,0.18,-0.3,0.56,0.98,0xff8a5c,11).rotation.x=Math.PI/2-0.28;
    box(mgHead,0.3,0.3,1.0,0.34,0.34,0.16,0x8a5a33);
    var mgArmL=box(mgHead,0.85,0.11,0.14,0.34-0.5,0.42,0.56,0x6b4a2f);mgArmL.rotation.y=0.5;
    var mgArmR=box(mgHead,0.85,0.11,0.14,0.34+0.5,0.42,0.56,0x6b4a2f);mgArmR.rotation.y=-0.5;
    box(mgHead,0.06,0.06,1.1,0.34,0.5,0.5,0xdfe6f2);
    cone(mgHead,0.11,0.3,0.34,0.5,1.14,0x19d3c5,8).rotation.x=Math.PI/2;
    b.crystal=crystal(mgHead,0.2,0,0.78,-0.34,0xffc21c);
    winFrame(g,0,1.35,0.78,0.34,0.46);
    doorFrame(g,0,0.74,0.9,0.52,0.88);
    banner(g,-0.7,1.75,0.52,0xffc21c);banner(g,0.7,1.75,0.52,0x19d3c5);
    var mgGlow=glowSprite(0xffc21c,2.8,0.45);mgGlow.position.set(0,3.2,0.3);g.add(mgGlow);
    if(lv>=3)crystal(g,0.2,-0.82,1.6,-0.4,acc);
  }else if(b.type==="flameSpitter"){
    platform(g,t,0x4a2a3a);
    cyl(g,0.74,0.98,1.45,0,1.02,0,0x7a3a4a,12);
    cyl(g,1.0,1.0,0.16,0,0.42,0,0xff6b1a,12);
    sph(g,0.34,-0.78,0.72,0.3,0xc25a1a,1.15);sph(g,0.34,0.78,0.72,0.3,0xc25a1a,1.15);
    cyl(g,0.12,0.12,0.5,-0.78,1.18,0.3,0x33334d,8);cyl(g,0.12,0.12,0.5,0.78,1.18,0.3,0x33334d,8);
    cyl(g,0.84,0.72,0.26,0,1.86,0,0x5c2a3a,12);
    var fsHead=new THREE.Group();fsHead.position.y=2.0;g.add(fsHead);b.head=fsHead;
    sph(fsHead,0.52,0,0.3,-0.12,0xa83a3a,0.95);
    var fsSnout=cone(fsHead,0.4,0.95,0,0.26,0.55,0xc25a3a,11);
    fsSnout.rotation.x=Math.PI/2+0.18;
    box(fsHead,0.5,0.14,0.7,0,-0.02,0.5,0x8a2e2e);
    [-0.18,0,0.18].forEach(function(off){
      cone(fsHead,0.06,0.22,off,0.02,0.78,0xffffff,6).rotation.x=Math.PI;});
    cone(fsHead,0.13,0.55,-0.34,0.78,-0.2,0xffd21c,8).rotation.z=0.4;
    cone(fsHead,0.13,0.55,0.34,0.78,-0.2,0xffd21c,8).rotation.z=-0.4;
    sph(fsHead,0.1,-0.26,0.52,0.3,0xffd21c,1);sph(fsHead,0.1,0.26,0.52,0.3,0xffd21c,1);
    sph(fsHead,0.05,-0.26,0.52,0.39,0x241243,1);sph(fsHead,0.05,0.26,0.52,0.39,0x241243,1);
    b.flame=cone(fsHead,0.3,1.05,0,0.2,1.15,0xff8a3c,9);
    b.flame.rotation.x=Math.PI/2+0.15;
    b.flame.material=mat(0xff8a3c,0.4,0,0xff6b1a);
    b.crystal=crystal(fsHead,0.2,0,0.92,-0.3,0xff6b1a);
    winFrame(g,0,1.15,0.8,0.34,0.44);
    doorFrame(g,0,0.72,0.9,0.5,0.86);
    banner(g,0.72,1.5,0.5,0xff6b1a);
    var fsGlow=glowSprite(0xff8a3c,3.0,0.5);fsGlow.position.set(0,2.6,0.5);g.add(fsGlow);
    if(lv>=3)crystal(g,0.2,-0.82,1.4,-0.4,acc);
  }else if(b.type==="craftStation"){
    platform(g,t,0xe8d8ae);
    box(g,1.7,0.95,1.5,0,0.78,0,0xb08968);
    box(g,1.86,0.14,1.66,0,1.32,0,0x8a5a33);
    [[-0.82,-0.72],[0.82,-0.72],[-0.82,0.72],[0.82,0.72]].forEach(function(pp){
      cyl(g,0.09,0.11,1.15,pp[0],1.95,pp[1],0x6b4a2f,8);});
    hipRoof(g,2.15,0.62,1.95,0,2.82,0,0x0da271,0xffc21c);
    box(g,0.72,0.3,0.44,-0.42,1.55,0.42,0x4a3a6b);
    cone(g,0.16,0.5,-0.78,1.58,0.42,0x9aa4b8,8).rotation.z=Math.PI/2;
    box(g,0.5,0.36,0.5,0.48,1.58,-0.36,0x33334d);
    sph(g,0.17,0.48,1.88,-0.36,0xff8a3c,0.8);
    chimney(g,0.72,2.5,-0.55,b);
    var csHead=new THREE.Group();csHead.position.y=1.4;g.add(csHead);b.head=csHead;
    var csKind=craftedKindOf(b);
    if(csKind==="heroHunter"){
      box(csHead,0.34,0.34,1.25,0,0.62,0.1,0x8a5a33);
      var csArmL=box(csHead,1.25,0.13,0.16,-0.72,0.72,0.56,0x6b4a2f);csArmL.rotation.y=0.5;
      var csArmR=box(csHead,1.25,0.13,0.16,0.72,0.72,0.56,0x6b4a2f);csArmR.rotation.y=-0.5;
      box(csHead,0.07,0.07,1.45,0,0.82,0.5,0xdfe6f2);
      cone(csHead,0.15,0.4,0,0.82,1.36,0xff2b6e,8).rotation.x=Math.PI/2;
      sph(csHead,0.3,0,0.3,-0.2,0x5c4a86,0.9);
      b.crystal=crystal(csHead,0.22,0,1.12,-0.34,0xff2b6e);
    }else if(csKind==="hotCandle"){
      cyl(csHead,0.42,0.5,0.95,0,0.48,0,0xfff3e0,14);
      cyl(csHead,0.5,0.54,0.16,0,0.08,0,0xffc21c,14);
      sph(csHead,0.16,0.36,0.82,0.18,0xfff3e0,1.5);sph(csHead,0.13,-0.38,0.66,-0.1,0xfff3e0,1.5);
      b.flame=cone(csHead,0.26,0.85,0,1.35,0,0xff8a3c,10);
      b.flame.material=mat(0xff8a3c,0.4,0,0xff6b1a);
      b.crystal=crystal(csHead,0.18,0,0.62,0.52,0xffd21c);
    }else if(csKind==="cakeLauncher"){
      cyl(csHead,0.58,0.62,0.34,0,0.18,0,0xff8fb8,16);
      cyl(csHead,0.46,0.5,0.3,0,0.5,0,0xfff3e0,16);
      cyl(csHead,0.34,0.38,0.28,0,0.79,0,0xff5f9e,16);
      sph(csHead,0.15,0,1.06,0,0xf0442e,1);
      var csBarrel=cyl(csHead,0.16,0.22,0.85,0,0.55,0.62,0x8a5a7a,11);
      csBarrel.rotation.x=Math.PI/2-0.35;
      sph(csHead,0.19,0,0.72,1.02,0xffc2da,1);
      b.crystal=crystal(csHead,0.18,0.5,0.95,-0.3,0xff8fd0);
    }else{
      cyl(csHead,0.3,0.42,0.5,0,0.26,0,0x6e5488,10);
      b.crystal=crystal(csHead,0.34,0,0.95,0,0x19d3c5);
      crystal(csHead,0.17,-0.5,0.55,0.2,0xffc21c);
      crystal(csHead,0.17,0.5,0.55,0.2,0xff4fa3);
    }
    doorFrame(g,0,0.72,0.76,0.52,0.9);
    banner(g,-0.72,1.7,0.62,0x0da271);banner(g,0.72,1.7,0.62,0xffc21c);
    var csGlow=glowSprite(csKind==="hotCandle"?0xff8a3c:csKind==="cakeLauncher"?0xff8fb8:0x19d3c5,2.7,0.45);
    csGlow.position.set(0,2.6,0.2);g.add(csGlow);
    if(lv>=3)crystal(g,0.2,-0.85,1.0,-0.5,acc);
  }else if(b.type==="revengeTower"){
    platform(g,t,0x2a1c40);
    cyl(g,0.72,1.0,2.0,0,1.3,0,0x3a2a5e,12);
    cyl(g,1.02,1.02,0.16,0,0.42,0,0xff2b3a,12);
    [0.95,1.5,2.05].forEach(function(ry,i){
      var rRing=new THREE.Mesh(new THREE.TorusGeometry(0.88-i*0.07,0.05,8,26),mat(0xff2b3a,0.35,0.3,0x8a0f1e));
      rRing.rotation.x=Math.PI/2;rRing.position.y=ry;rRing.castShadow=true;g.add(rRing);
    });
    cyl(g,0.86,0.74,0.26,0,2.42,0,0x241243,12);
    var rvHead=new THREE.Group();rvHead.position.y=2.56;g.add(rvHead);b.head=rvHead;
    sph(rvHead,0.46,0,0.16,-0.08,0x2a1040,0.92);
    b.crystal=crystal(rvHead,0.46,0,0.85,0,0xff2b3a);
    crystal(rvHead,0.22,-0.56,0.48,0.16,0xb07fe8);
    crystal(rvHead,0.22,0.56,0.48,0.16,0xff6b1a);
    cone(rvHead,0.14,0.6,-0.5,0.85,-0.25,0x241243,8).rotation.z=0.45;
    cone(rvHead,0.14,0.6,0.5,0.85,-0.25,0x241243,8).rotation.z=-0.45;
    var rvStacks=Math.max(0,Math.min(5,b.revengeStacks||0));
    for(var rvi=0;rvi<5;rvi++){
      var rva=(rvi/5)*Math.PI*2+0.6;
      var tally=crystal(g,0.16,Math.cos(rva)*0.92,0.72,Math.sin(rva)*0.92,
        rvi<rvStacks?0xff2b3a:0x55506e);
      if(rvi<rvStacks)tally.material=mat(0xff2b3a,0.3,0,0xc21807);
    }
    winFrame(g,0,1.6,0.76,0.34,0.48);
    doorFrame(g,0,0.78,0.9,0.52,0.92);
    banner(g,-0.72,2.0,0.52,0xff2b3a);banner(g,0.72,2.0,0.52,0x7b2e8f);
    var rvGlow=glowSprite(0xff2b3a,3.2,0.5);rvGlow.position.set(0,3.6,0.2);g.add(rvGlow);
    if(lv>=3)crystal(g,0.2,-0.85,1.7,-0.4,acc);
  }else if(b.type==="stormWizard"){
    platform(g,t,0xe8d9f7);
    cyl(g,0.7,0.96,1.9,0,1.25,0,0x6e5488,12);
    cyl(g,0.98,0.98,0.16,0,0.42,0,0xffd21c,12);
    cyl(g,0.9,0.78,0.26,0,2.32,0,0x4a3a6b,12);
    var swHead=new THREE.Group();swHead.position.y=2.46;g.add(swHead);b.head=swHead;
    cone(swHead,0.42,0.85,0,0.44,0,0x7b4fd0,12);
    sph(swHead,0.24,0,0.98,0,0xffe3c8,1);
    sph(swHead,0.2,0,0.78,0.14,0xf7f3ea,1.35);
    cyl(swHead,0.46,0.46,0.09,0,1.14,0,0x5c3aa8,14);
    var swHat=cone(swHead,0.4,0.95,0.06,1.62,0,0x7b4fd0,12);swHat.rotation.z=-0.22;
    sph(swHead,0.11,0.28,2.06,0,0xffd21c,1);
    cyl(swHead,0.045,0.045,1.5,0.52,0.75,0.25,0x8a5a33,7);
    b.crystal=crystal(swHead,0.26,0.52,1.72,0.25,0xffd21c);
    crystal(swHead,0.16,-0.52,0.9,0.2,0x7ce8ff);
    winFrame(g,0,1.5,0.74,0.34,0.48);
    doorFrame(g,0,0.76,0.88,0.52,0.9);
    banner(g,-0.7,1.9,0.52,0x7b4fd0);banner(g,0.7,1.9,0.52,0xffd21c);
    var swGlow=glowSprite(0xffd21c,3.0,0.5);swGlow.position.set(0,4.1,0.25);g.add(swGlow);
    if(lv>=3)crystal(g,0.2,0.82,1.5,-0.4,acc);
  }else if(b.type==="spikyTower"){
    platform(g,t,0xd9e8d9);
    cyl(g,0.92,1.08,1.15,0,0.86,0,0x5a7a6e,12);
    cyl(g,1.1,1.1,0.16,0,0.42,0,0x2ee6a8,12);
    for(var spi=0;spi<10;spi++){
      var spa=spi/10*Math.PI*2;
      var spike=cone(g,0.17,0.85,Math.cos(spa)*1.02,0.42,Math.sin(spa)*1.02,0xdfe6f2,7);
      spike.rotation.z=Math.cos(spa)*-0.5;spike.rotation.x=Math.sin(spa)*0.5;
    }
    cyl(g,0.8,0.68,0.26,0,1.56,0,0x3a5a4e,12);
    var spHead=new THREE.Group();spHead.position.y=1.7;g.add(spHead);b.head=spHead;
    sph(spHead,0.5,0,0.24,0,0x4a6e5e,0.92);
    for(var spi2=0;spi2<7;spi2++){
      var spa2=spi2/7*Math.PI*2;
      var crown=cone(spHead,0.13,0.72,Math.cos(spa2)*0.42,0.72,Math.sin(spa2)*0.42,0xdfe6f2,7);
      crown.rotation.z=Math.cos(spa2)*-0.42;crown.rotation.x=Math.sin(spa2)*0.42;
    }
    cone(spHead,0.18,0.95,0,0.95,0,0x2ee6a8,8);
    b.crystal=crystal(spHead,0.22,0,0.42,0.48,0x2ee6a8);
    sph(spHead,0.09,-0.2,0.42,0.44,0xffd21c,1);sph(spHead,0.09,0.2,0.42,0.44,0xffd21c,1);
    winFrame(g,0,0.95,0.88,0.34,0.44);
    doorFrame(g,0,0.7,0.96,0.5,0.84);
    banner(g,0.76,1.3,0.55,0x2ee6a8);
    var spGlow=glowSprite(0x2ee6a8,2.6,0.42);spGlow.position.set(0,2.9,0.2);g.add(spGlow);
    if(lv>=3)crystal(g,0.2,-0.88,1.15,-0.45,acc);
  }else if(b.type==="firecracker"){
    platform(g,t,0xf7e3d9);
    cyl(g,0.72,0.98,1.65,0,1.12,0,0xa85a4a,12);
    cyl(g,1.0,1.0,0.16,0,0.42,0,0xffc21c,12);
    cyl(g,0.88,0.76,0.26,0,2.06,0,0x7a3a2e,12);
    var fcHead=new THREE.Group();fcHead.position.y=2.2;g.add(fcHead);b.head=fcHead;
    sph(fcHead,0.44,0,0.12,-0.14,0x7a3a2e,0.9);
    [[-0.44,0.1],[ -0.15,0.32],[0.15,0.32],[0.44,0.1]].forEach(function(off,i){
      var tube=cyl(fcHead,0.15,0.17,0.95,off[0],0.55,off[1],0x33334d,10);
      tube.rotation.x=-0.42;
      var rocket=cyl(fcHead,0.11,0.11,0.55,off[0],0.98,off[1]+0.2,i%2?0xffc21c:0xf0442e,9);
      rocket.rotation.x=-0.42;
      var tip=cone(fcHead,0.13,0.34,off[0],1.32,off[1]+0.32,i%2?0xf0442e:0xffc21c,9);
      tip.rotation.x=-0.42;
    });
    b.crystal=crystal(fcHead,0.2,0,0.62,-0.5,0xffc21c);
    sph(g,0.2,-0.74,0.5,0.66,0xf0442e,1);sph(g,0.17,0.76,0.46,0.62,0xffc21c,1);
    winFrame(g,0,1.3,0.78,0.34,0.46);
    doorFrame(g,0,0.74,0.9,0.52,0.88);
    banner(g,-0.72,1.7,0.52,0xf0442e);banner(g,0.72,1.7,0.52,0xffc21c);
    var fcGlow=glowSprite(0xffc21c,2.9,0.48);fcGlow.position.set(0,3.6,0.4);g.add(fcGlow);
    if(lv>=3)crystal(g,0.2,-0.84,1.5,-0.4,acc);
  }else if(b.type==="airBurst"){
    cyl(g,0.4,0.48,0.13,0,0.07,0,0x5a7ab8,12);
    sph(g,0.34,0,0.42,0,0x7cc6f5,0.95);
    for(var abi=0;abi<8;abi++){
      var aba=abi/8*Math.PI*2;
      var abSpike=cone(g,0.08,0.3,Math.cos(aba)*0.4,0.42,Math.sin(aba)*0.4,0xdfe6f2,7);
      abSpike.rotation.z=-Math.PI/2;abSpike.rotation.y=-aba;
    }
    crystal(g,0.15,0,0.85,0,0x19d3c5);
    box(g,0.5,0.09,0.09,0,0.2,0.38,0xffc21c);
    var abGlow=glowSprite(0x7cc6f5,1.6,0.45);abGlow.position.set(0,0.5,0);g.add(abGlow);
  }else if(b.type==="giantBoom"){
    cyl(g,0.48,0.55,0.15,0,0.08,0,0x6e5a92,14);
    sph(g,0.46,0,0.52,0,0x33334d,0.95);
    cyl(g,0.13,0.17,0.22,0,0.98,0,0x8a5a33,9);
    b.flame=cone(g,0.12,0.4,0.1,1.28,0,0xffd21c,8);b.flame.material=mat(0xffd21c,0.4,0,0xffb300);
    sph(g,0.14,-0.24,0.72,0.36,0xff8fb8,1);sph(g,0.11,0.3,0.55,0.34,0xffa8c8,1);
    sph(g,0.1,0.05,0.85,0.4,0xffc2da,1);
    box(g,0.66,0.12,0.1,0,0.28,0.46,0xf0442e);
    box(g,0.66,0.12,0.1,0,0.28,0.46,0xffc21c).rotation.z=0.0;
  }else if(b.type==="skeletonBell"){
    cyl(g,0.46,0.54,0.14,0,0.07,0,0x55506e,12);
    cyl(g,0.05,0.07,0.95,-0.34,0.55,0,0x6b4a2f,7);
    cyl(g,0.05,0.07,0.95,0.34,0.55,0,0x6b4a2f,7);
    box(g,0.9,0.1,0.12,0,1.05,0,0x6b4a2f);
    var bellMesh=cone(g,0.34,0.55,0,0.68,0,0xffc21c,14);bellMesh.rotation.x=Math.PI;
    sph(g,0.3,0,0.92,0,0xffd76e,0.7);
    sph(g,0.1,0,0.38,0,0x8a5a33,1);
    sph(g,0.16,0,0.22,0.36,0xf7f3ea,1);
    sph(g,0.045,-0.06,0.26,0.5,0x241243,1);sph(g,0.045,0.06,0.26,0.5,0x241243,1);
    crystal(g,0.11,0,1.28,0,0xb07fe8);
    var sbGlow=glowSprite(0xffd21c,1.7,0.45);sbGlow.position.set(0,0.75,0);g.add(sbGlow);
  }else if(b.type==="tornadoJar"){
    cyl(g,0.42,0.5,0.14,0,0.07,0,0x5a7ab8,12);
    sph(g,0.42,0,0.5,0,0xbdf3ff,1.05);
    cyl(g,0.2,0.26,0.24,0,0.98,0,0x8a5a33,10);
    var tjSpin=new THREE.Group();tjSpin.position.y=0.5;g.add(tjSpin);b.spin=tjSpin;
    [0.34,0.26,0.17].forEach(function(rr,i){
      var tjRing=new THREE.Mesh(new THREE.TorusGeometry(rr,0.045,8,22),mat(0xffffff,0.35,0,0x7cc6f5));
      tjRing.rotation.x=Math.PI/2.25;tjRing.position.y=-0.22+i*0.22;tjSpin.add(tjRing);
    });
    crystal(g,0.13,0,1.28,0,0x7ce8ff);
    box(g,0.54,0.09,0.09,0,0.24,0.42,0x19d3c5);
    var tjGlow=glowSprite(0x7ce8ff,1.9,0.5);tjGlow.position.set(0,0.55,0);g.add(tjGlow);
  }else if(b.type==="gigaBomb"){
    cyl(g,0.5,0.58,0.16,0,0.08,0,0x2a1040,14);
    sph(g,0.5,0,0.58,0,0x241243,0.95);
    var gRing=new THREE.Mesh(new THREE.TorusGeometry(0.5,0.06,8,26),mat(0xff2b6e,0.35,0.4,0xc2185a));
    gRing.rotation.x=Math.PI/2.4;gRing.position.y=0.58;gRing.castShadow=true;g.add(gRing);
    b.crystal=crystal(g,0.3,0,1.32,0,0xff2b6e);
    crystal(g,0.16,-0.42,0.95,0.28,0xb07fe8);
    crystal(g,0.16,0.44,0.9,-0.2,0xffd21c);
    b.flame=cone(g,0.13,0.44,0.12,1.72,0,0xffd21c,8);b.flame.material=mat(0xffd21c,0.4,0,0xffb300);
    box(g,0.7,0.13,0.1,0,0.32,0.5,0xff2b6e);
    var gGlow=glowSprite(0xff2b6e,2.4,0.6);gGlow.position.set(0,0.85,0);g.add(gGlow);
  }else if(b.type==="paperLantern"){
    contactShadow(g,0.55,0.55);
    cyl(g,0.18,0.24,0.24,0,0.12,0,0x8a76b8,9);
    cyl(g,0.045,0.065,1.3,0,0.88,0,0x6b4a2f,8);
    var armLant=cyl(g,0.04,0.04,0.62,0.24,1.56,0,0x6b4a2f,7);armLant.rotation.z=Math.PI/2;
    sph(g,0.34,0.48,1.18,0,0xffd9a0,1.12);
    [0.92,1.08,1.24,1.4].forEach(function(ly){
      var lr=new THREE.Mesh(new THREE.TorusGeometry(0.31-Math.abs(ly-1.18)*0.35,0.025,7,22),mat(0xff8a5c,0.6));
      lr.rotation.x=Math.PI/2;lr.position.set(0.48,ly,0);g.add(lr);
    });
    cyl(g,0.13,0.16,0.1,0.48,1.55,0,0x7a2e4d,10);
    cyl(g,0.15,0.12,0.1,0.48,0.8,0,0x7a2e4d,10);
    crystal(g,0.1,0.48,0.62,0,0xff4fa3);
    var lantGlow=glowSprite(0xffc98a,2.0,0.62);lantGlow.position.set(0.48,1.18,0);g.add(lantGlow);
  }else if(b.type==="sakuraStatue"){
    contactShadow(g,0.9,0.9);
    cyl(g,0.48,0.58,0.24,0,0.12,0,0x8a76b8,10);
    cyl(g,0.38,0.46,0.28,0,0.38,0,0xa68fd0,10);
    sph(g,0.34,0,0.92,0,0x9a86b8,1.18);
    sph(g,0.27,0,1.48,0,0xbcaee4,1);
    sph(g,0.055,-0.1,1.52,0.25,0x19d3c5,1);sph(g,0.055,0.1,1.52,0.25,0x19d3c5,1);
    cone(g,0.12,0.34,-0.22,1.82,0,0x8a76b8,7);cone(g,0.12,0.34,0.22,1.82,0,0x8a76b8,7);
    sph(g,0.24,-0.42,1.02,0.12,0x8a76b8,1.25);sph(g,0.24,0.42,1.02,0.12,0x8a76b8,1.25);
    sph(g,0.3,0,1.82,-0.08,0xffa8c8,0.72);sph(g,0.2,0.28,1.72,0.12,0xffc2da,0.72);
    crystal(g,0.15,0,0.98,0.36,0xff4fa3);
    sph(g,0.09,-0.38,0.58,0.38,0xff8fb8,0.85);sph(g,0.08,0.4,0.56,0.34,0xfff3b0,0.85);
  }else if(b.type==="crystalFountain"){
    contactShadow(g,2.05,2.05);
    cyl(g,1.02,1.14,0.34,0,0.2,0,0x9a86b8,18);
    cyl(g,0.9,0.96,0.2,0,0.42,0,0x7cc6f5,18);
    cyl(g,0.2,0.3,0.85,0,0.82,0,0xa68fd0,12);
    cyl(g,0.52,0.42,0.18,0,1.28,0,0xcbb8e8,16);
    cyl(g,0.44,0.44,0.1,0,1.4,0,0x7fe8f2,16);
    b.crystal=crystal(g,0.34,0,2.02,0,0x19d3c5);
    crystal(g,0.18,-0.62,0.82,0.42,0xff8fd0);crystal(g,0.18,0.62,0.82,-0.42,0xffd21c);
    [[-0.55,0.35],[0.55,0.35],[-0.55,-0.35],[0.55,-0.35]].forEach(function(pp){
      var fall=cyl(g,0.045,0.065,0.72,pp[0],0.92,pp[1],0xbdf3ff,8);
      fall.material=mat(0xbdf3ff,0.16,0,0x7cc6f5);
    });
    sph(g,0.13,-0.45,0.62,0.55,0xff8fb8,0.8);sph(g,0.11,0.5,0.6,-0.5,0xfff3b0,0.8);
    var fountGlow=glowSprite(0x7fe8f2,3.0,0.42);fountGlow.position.set(0,1.35,0);g.add(fountGlow);
    for(var fri=0;fri<2;fri++){
      var fripple=new THREE.Mesh(new THREE.RingGeometry(0.5,0.58,32),
        new THREE.MeshBasicMaterial({color:0xd8fbff,transparent:true,opacity:0.55,
          side:THREE.DoubleSide,depthWrite:false}));
      fripple.rotation.x=-Math.PI/2;fripple.position.y=0.54;
      fripple.name="aRipple";fripple.userData={ph:fri*0.5,max:1.5};
      fripple.renderOrder=3;g.add(fripple);
    }
  }else if(b.type==="victoryBanner"){
    contactShadow(g,0.65,0.65);
    cyl(g,0.34,0.44,0.26,0,0.13,0,0x8a76b8,10);
    cyl(g,0.055,0.075,2.25,0,1.28,0,0x6b4a2f,8);
    sph(g,0.13,0,2.52,0,0xffc21c,1);
    var vrod=cyl(g,0.04,0.04,0.92,0,2.28,0.05,0xffc21c,8);vrod.rotation.z=Math.PI/2;
    var vcloth=new THREE.Group();vcloth.position.set(0,2.2,0.08);vcloth.name="aBanner";g.add(vcloth);
    extr(vcloth,[[-0.4,0],[0.4,0],[0.4,-0.9],[0,-0.7],[-0.4,-0.9]],
      0.05,0x7b4fd0,0,0,0,0.02,0.85);
    extr(vcloth,[[-0.4,-0.76],[0.4,-0.76],[0.4,-0.9],[0,-0.7],[-0.4,-0.9]],
      0.055,0xffc21c,0,0,0.01,0.015,0.5);
    crystal(vcloth,0.17,0,-0.34,0.1,0xff4fa3);
    sph(g,0.16,-0.38,0.42,0.34,0x37b58a,0.75);sph(g,0.15,0.38,0.4,0.32,0x2fa67e,0.75);
    sph(g,0.08,-0.3,0.58,0.42,0xff8fb8,0.85);sph(g,0.07,0.32,0.56,0.4,0xfff3b0,0.85);
  }else if(b.type==="darkDrill"){
    platform(g,t,0xd9c6f2);
    cyl(g,0.82,0.98,0.55,0,0.58,0,0x4a3a6b,12);
    cyl(g,0.88,0.88,0.14,0,0.9,0,0xffc21c,12);
    var drillBit=cone(g,0.42,1.05,0,1.05,0,0x9aa4b8,10);drillBit.rotation.x=Math.PI;
    var darkOrb=sph(g,0.46,0,1.95,0,0x7b2e8f,1.05);
    darkOrb.material=mat(0x7b2e8f,0.16,0,0x4a1a6e);darkOrb.name="aFill";b.fill=darkOrb;
    var dRing=new THREE.Mesh(new THREE.TorusGeometry(0.52,0.05,8,26),mat(0xffc21c,0.32,0.65));
    dRing.rotation.x=Math.PI/2.4;dRing.position.y=1.95;dRing.castShadow=true;g.add(dRing);
    [[-0.62,-0.62],[0.62,-0.62],[0.62,0.62],[-0.62,0.62]].forEach(function(pp){
      cyl(g,0.055,0.07,1.5,pp[0],1.05,pp[1],0x4a3a6b,7);
      crystal(g,0.13,pp[0],1.92,pp[1],0xb07fe8);});
    b.crystal=crystal(g,0.26,0,2.85,0,0xb07fe8);
    crystal(g,0.2,-0.72,0.75,0.55,0x7b2e8f);crystal(g,0.16,0.74,0.68,-0.5,0xff4fa3);
    var darkGlow=glowSprite(0x9b5de5,2.9,0.5);darkGlow.position.set(0,1.95,0);g.add(darkGlow);
  }else if(b.type==="darkVault"){
    platform(g,t,0xd9c6f2);
    box(g,1.62,1.35,1.5,0,0.98,0,0x4a3a6b);
    cornerBeams(g,1.62,1.5,0.3,1.35);
    box(g,1.78,0.18,1.66,0,1.72,0,0xffc21c);
    hipRoof(g,1.95,0.72,1.82,0,2.16,0,0x2a1040,0x4a2c8a);
    cyl(g,0.52,0.52,0.18,0,1.02,0.79,0xffc21c,24).rotation.x=Math.PI/2;
    cyl(g,0.4,0.4,0.22,0,1.02,0.84,0x2a1040,24).rotation.x=Math.PI/2;
    crystal(g,0.22,0,1.02,1.04,0xb07fe8);
    b.crystal=crystal(g,0.3,0,2.88,0,0x7b2e8f);
    crystal(g,0.18,-0.72,0.6,0.62,0xb07fe8);crystal(g,0.15,0.74,0.55,0.6,0xff4fa3);
    var dvGlow=glowSprite(0x9b5de5,2.7,0.42);dvGlow.position.set(0,1.55,0.45);g.add(dvGlow);
  }else if(b.type==="heroHall"){
    platform(g,t,0xf3e3ff);
    box(g,2.5,1.35,1.55,0,0.98,0,0xf7f3ea);
    cornerBeams(g,2.5,1.55,0.3,1.35);
    box(g,2.62,0.14,1.67,0,1.7,0,0xffc21c);
    hipRoof(g,3.05,1.0,2.1,0,2.25,0,0x7b4fd0,0x4a2c8a);
    doorFrame(g,0,0.88,0.79,0.7,1.1);
    winFrame(g,-0.88,1.15,0.79,0.42,0.52);winFrame(g,0.88,1.15,0.79,0.42,0.52);
    banner(g,-1.28,1.85,0.72,0x7b4fd0);banner(g,1.28,1.85,0.72,0xff4fa3);
    crystal(g,0.24,0,2.15,0.86,0xffd21c);
    b.crystal=crystal(g,0.34,0,3.35,0,0xffd21c);
    flagPole(g,-1.35,0.25,-0.75,0xffd21c,b);flagPole(g,1.35,0.25,-0.75,0xff4fa3,b);
    sph(g,0.2,-1.15,0.45,0.72,0xffa8c8,0.8);sph(g,0.17,1.15,0.45,0.72,0xfff3b0,0.8);
  }else if(b.type==="workshop"){
    platform(g,t,0xf7e3c8);
    box(g,2.5,1.2,1.55,0,0.9,0,0xe8c39a);
    cornerBeams(g,2.5,1.55,0.3,1.2);
    box(g,2.62,0.14,1.67,0,1.55,0,0x6b4a2f);
    hipRoof(g,3.05,0.9,2.1,0,2.05,0,0xc25a1a,0x8a3d10);
    doorFrame(g,-0.6,0.8,0.79,0.85,1.0);
    winFrame(g,0.8,1.05,0.79,0.42,0.5);
    chimney(g,0.85,2.2,-0.35,b);
    [[0.55,0.95],[1.15,0.95]].forEach(function(pp){
      var wheel=cyl(g,0.3,0.3,0.12,pp[0],0.55,pp[1],0x4a3220,14);wheel.rotation.x=Math.PI/2;
      sph(g,0.11,pp[0],0.55,pp[1]+0.08,0xffc21c,1);});
    box(g,0.9,0.16,0.16,0.85,1.05,0.95,0x8a5a33);
    crystal(g,0.2,0.85,1.32,0.95,0x19d3c5);
    b.crystal=crystal(g,0.28,0,2.95,0,0xff8a3c);
    coinPile(g,-1.1,0.65,0.26);
  }else if(b.type==="blacksmith"){
    platform(g,t,0xe8d8ae);
    box(g,1.55,1.15,1.45,0,0.88,0,0x8a76b8);
    cornerBeams(g,1.55,1.45,0.3,1.15);
    hipRoof(g,1.95,0.8,1.85,0,1.85,0,0x33334d,0x241243);
    doorFrame(g,-0.35,0.78,0.74,0.55,0.95);
    winFrame(g,0.45,1.05,0.74,0.36,0.44);
    chimney(g,-0.55,2.15,-0.4,b);
    box(g,0.62,0.22,0.4,0.55,0.62,0.72,0x4a3a6b);
    box(g,0.4,0.3,0.34,0.55,0.4,0.72,0x33334d);
    var forgeFlame=cone(g,0.17,0.5,-0.62,0.85,0.62,0xff8a3c,8);
    forgeFlame.material=mat(0xff8a3c,0.4,0,0xff6a00);b.flame=forgeFlame;
    cyl(g,0.26,0.32,0.5,-0.62,0.55,0.62,0x4a3220,10);
    crystal(g,0.16,0.62,1.05,0.55,0xff8fd0);crystal(g,0.14,-0.15,1.0,0.72,0x7cc6f5);
    b.crystal=crystal(g,0.26,0,2.6,0,0xff8a3c);
    var forgeGlow=glowSprite(0xff8a3c,2.4,0.45);forgeGlow.position.set(-0.4,1.0,0.6);g.add(forgeGlow);
  }else if(b.type==="helperHut"){
    platform(g,t,0xfff0dd);
    box(g,1.4,1.0,1.3,0,0.8,0,0xfff3e0);
    cornerBeams(g,1.4,1.3,0.3,1.0);
    hipRoof(g,1.85,0.85,1.75,0,1.72,0,0xff8a5c,0xc25a1a);
    doorFrame(g,0,0.72,0.66,0.52,0.85);
    winFrame(g,-0.45,1.0,0.66,0.32,0.4);winFrame(g,0.45,1.0,0.66,0.32,0.4);
    sph(g,0.19,-0.68,0.45,0.62,0x37b58a,0.8);sph(g,0.16,0.68,0.42,0.6,0xffa8c8,0.8);
    crystal(g,0.18,0,2.35,0,0x19d3c5);
    flagPole(g,0.72,0.2,0.62,0xff8a5c,b);
  }else if(b.type==="petHouse"){
    platform(g,t,0xffe3f0);
    box(g,1.45,1.0,1.35,0,0.8,0,0xffe3f0);
    cornerBeams(g,1.45,1.35,0.3,1.0);
    hipRoof(g,1.9,0.85,1.8,0,1.72,0,0xff8fb8,0xc94f86);
    var petDoor=cyl(g,0.34,0.34,0.1,0,0.62,0.7,0x7a2e4d,18);petDoor.rotation.x=Math.PI/2;
    winFrame(g,-0.48,1.05,0.69,0.3,0.38);winFrame(g,0.48,1.05,0.69,0.3,0.38);
    sph(g,0.2,-0.72,0.45,0.6,0xffc2da,0.8);sph(g,0.17,0.72,0.42,0.58,0xfff3b0,0.8);
    sph(g,0.13,0.55,0.4,0.78,0xff4fa3,0.7);
    b.crystal=crystal(g,0.22,0,2.42,0,0xff8fd0);
    var petGlow=glowSprite(0xff8fb8,2.3,0.4);petGlow.position.set(0,1.2,0.4);g.add(petGlow);
  }else if(b.type==="guardianShrine"){
    platform(g,t,0xe8e2f7);
    cyl(g,0.72,0.88,0.35,0,0.48,0,0x8a76b8,12);
    cyl(g,0.58,0.7,0.3,0,0.8,0,0xa68fd0,12);
    sph(g,0.52,0,1.55,0,0x9a86b8,1.2);
    sph(g,0.4,0,2.35,0,0xbcaee4,1);
    sph(g,0.08,-0.15,2.42,0.36,0x19d3c5,1);sph(g,0.08,0.15,2.42,0.36,0x19d3c5,1);
    cone(g,0.17,0.5,-0.32,2.82,0,0x8a76b8,7);cone(g,0.17,0.5,0.32,2.82,0,0x8a76b8,7);
    sph(g,0.36,-0.62,1.65,0.15,0x8a76b8,1.25);sph(g,0.36,0.62,1.65,0.15,0x8a76b8,1.25);
    sph(g,0.42,0,2.78,-0.1,0xffa8c8,0.7);sph(g,0.3,0.4,2.62,0.18,0xffc2da,0.7);
    b.crystal=crystal(g,0.26,0,1.62,0.55,0xffd21c);
    [[-0.78,0.72],[0.78,0.72]].forEach(function(pp){
      cyl(g,0.09,0.12,0.85,pp[0],0.72,pp[1],0x4a3a6b,8);
      sph(g,0.14,pp[0],1.28,pp[1],0xffe9a8,1);});
    var shrineGlow=glowSprite(0xffd21c,3.1,0.45);shrineGlow.position.set(0,1.9,0.3);g.add(shrineGlow);
  }else if(b.type==="darkBarracks"){
    platform(g,t,0xd9c6f2);
    box(g,2.5,1.25,1.55,0,0.92,0,0x5c4a86);
    cornerBeams(g,2.5,1.55,0.3,1.25);
    box(g,2.62,0.14,1.67,0,1.58,0,0x241243);
    hipRoof(g,3.05,0.95,2.1,0,2.12,0,0x2a1040,0x4a2c8a);
    doorFrame(g,0,0.82,0.79,0.66,1.0);
    winFrame(g,-0.85,1.08,0.79,0.42,0.5);winFrame(g,0.85,1.08,0.79,0.42,0.5);
    banner(g,-1.28,1.75,0.72,0x7b2e8f);banner(g,1.28,1.75,0.72,0x2a1040);
    crystal(g,0.26,0,1.95,0.86,0xb07fe8);
    b.crystal=crystal(g,0.32,0,3.05,0,0x7b2e8f);
    flagPole(g,-1.35,0.25,-0.75,0xb07fe8,b);flagPole(g,1.35,0.25,-0.75,0x7b2e8f,b);
    var dbGlow=glowSprite(0x9b5de5,2.8,0.42);dbGlow.position.set(0,1.6,0.5);g.add(dbGlow);
  }else if(b.type==="squadBarracks"){
    platform(g,t,0xd9f2e4);
    box(g,2.5,1.25,1.55,0,0.92,0,0xd9f2e4);
    cornerBeams(g,2.5,1.55,0.3,1.25);
    box(g,2.62,0.14,1.67,0,1.58,0,0x6b4a2f);
    hipRoof(g,3.05,0.95,2.1,0,2.12,0,0x0da271,0x07714e);
    doorFrame(g,0,0.82,0.79,0.66,1.0);
    winFrame(g,-0.85,1.08,0.79,0.42,0.5);winFrame(g,0.85,1.08,0.79,0.42,0.5);
    banner(g,-1.28,1.75,0.72,0x0da271);banner(g,1.28,1.75,0.72,0x2a7ad8);
    sph(g,0.17,-0.4,1.95,0.82,0x2a7ad8,1);sph(g,0.19,0,2.05,0.82,0xf0442e,1);sph(g,0.17,0.4,1.95,0.82,0x2fa67e,1);
    b.crystal=crystal(g,0.3,0,3.05,0,0x2ee6a8);
    flagPole(g,-1.35,0.25,-0.75,0x2ee6a8,b);flagPole(g,1.35,0.25,-0.75,0xffc21c,b);
  }else if(b.type==="darkSpellForge"){
    platform(g,t,0xd9c6f2);
    cyl(g,0.8,0.96,0.6,0,0.6,0,0x2a1040,12);
    cyl(g,0.88,0.88,0.15,0,0.95,0,0xb07fe8,12);
    var darkBrew=sph(g,0.58,0,1.18,0,0x7b2e8f,0.62);
    darkBrew.material=mat(0x7b2e8f,0.16,0,0x4a1a6e);darkBrew.name="aFill";b.fill=darkBrew;
    [[-0.62,-0.62],[0.62,-0.62],[0.62,0.62],[-0.62,0.62]].forEach(function(pp){
      cyl(g,0.055,0.07,1.35,pp[0],1.0,pp[1],0x4a3a6b,7);
      sph(g,0.09,pp[0],1.74,pp[1],0xb07fe8,1);});
    b.crystal=crystal(g,0.3,0,2.3,0,0xb07fe8);
    sph(g,0.15,0.5,1.75,0.3,0xff8fd0,1);sph(g,0.11,-0.48,1.95,-0.25,0xb07fe8,1);
    var dsfGlow=glowSprite(0x9b5de5,2.9,0.5);dsfGlow.position.set(0,1.5,0);g.add(dsfGlow);
  }else if(b.type==="tree"){
    contactShadow(g,1.15,1.15);
    cyl(g,0.6,0.7,0.08,0,0.04,0,0x2f9e5e,14); /* dark grass ring at the trunk */
    if(b.id%3===2){ /* pine variant — canopy sways in the wind */
      cyl(g,0.12,0.2,0.85,0,0.42,0,0x7a4a2b,7);
      var pine=new THREE.Group();pine.position.y=0.85;g.add(pine);b.canopy=pine;
      cone(pine,0.82,1.15,0,0.47,0,0x2e9e6b,9).userData.noTex=true;
      cone(pine,0.62,1.0,0,1.2,0,0x35b57a,9).userData.noTex=true;
      cone(pine,0.42,0.85,0,1.87,0,0x27855c,9).userData.noTex=true;
      cone(pine,0.34,0.42,0.14,1.06,0.2,0x4fbf72,8).userData.noTex=true;
      cone(pine,0.26,0.36,0.1,1.72,0.16,0x63cc7e,8).userData.noTex=true;
      sph(pine,0.09,0.4,0.65,0.42,0xffa8c8,1);sph(pine,0.08,-0.35,1.1,0.3,0xffc2da,1);
      sph(pine,0.08,0.22,1.65,0.26,0xfff3b0,1);
      crystal(pine,0.13,0,2.47,0,0xffd21c);
      mergeStatic(pine);
    }else{ /* layered sakura canopy: trunk shows, pink/white/green layers */
      cyl(g,0.13,0.23,1.45,0,0.72,0,0x6b4226,7);
      var br1=cyl(g,0.055,0.09,0.75,0.28,1.42,0.08,0x6b4226,6);br1.rotation.z=-0.7;
      var br2=cyl(g,0.05,0.08,0.65,-0.26,1.5,-0.06,0x6b4226,6);br2.rotation.z=0.75;
      var canopy=new THREE.Group();canopy.position.y=1.45;g.add(canopy);b.canopy=canopy;
      sph(canopy,0.6,0,0.16,0,0xc94f86,0.6); /* dark under-canopy shade */
      sph(canopy,0.62,0,0.33,0,0x3fae6e,0.8);
      sph(canopy,0.66,0,0.63,0,0xffa8c8,0.86);
      sph(canopy,0.46,0.48,0.37,0.24,0xff8fb8,0.86);
      sph(canopy,0.42,-0.46,0.45,-0.18,0xffc2da,0.86);
      sph(canopy,0.38,0.1,1.03,-0.12,0xffe3f0,0.84);
      sph(canopy,0.32,-0.26,0.79,0.36,0xff8fb8,0.84);
      sph(canopy,0.27,0.4,0.85,0.26,0xffffff,0.8);
      sph(canopy,0.22,-0.5,0.67,0.3,0xffe3f0,0.8);
      sph(canopy,0.1,0.56,0.11,0.36,0xffd76e,1);
      sph(canopy,0.09,-0.54,0.19,0.26,0xffc2da,1);
      mergeStatic(canopy);
    }
  }else if(b.type==="rock"){
    contactShadow(g,1.1,1.1);
    cyl(g,0.64,0.74,0.08,0,0.04,0,0x2f9e5e,14);
    var r=new THREE.Mesh(new THREE.DodecahedronGeometry(0.55),mat(0x9a86b8));
    r.position.y=0.46;r.rotation.set(0.4,0.8,0.2);r.castShadow=true;r.receiveShadow=true;g.add(r);
    var r2=new THREE.Mesh(new THREE.DodecahedronGeometry(0.34),mat(0x8a76b8));
    r2.position.set(-0.46,0.28,0.32);r2.rotation.y=1.2;r2.castShadow=true;g.add(r2);
    var r3=new THREE.Mesh(new THREE.DodecahedronGeometry(0.26),mat(0xa68fd0));
    r3.position.set(0.44,0.22,0.38);r3.castShadow=true;g.add(r3);
    sph(g,0.3,0.05,0.88,-0.1,0x37b58a,0.45);
    crystal(g,0.19,0.32,0.92,0.16,0x19d3c5);
    crystal(g,0.13,-0.3,0.62,-0.3,0xff4fa3);
  }else if(b.type==="pond"){
    contactShadow(g,2.1,2.1);
    cyl(g,1.18,1.28,0.12,0,0.06,0,0xe8d8ae,18); /* sandy shore */
    cyl(g,1.02,1.1,0.34,0,0.17,0,0x9a86b8,16);
    var water=new THREE.Mesh(new THREE.CylinderGeometry(0.9,0.9,0.16,20),
      new THREE.MeshStandardMaterial({map:TEXTURES.water,roughness:0.1,metalness:0.12,
        emissive:0x1a7a9e,emissiveIntensity:0.32}));
    water.position.y=0.36;water.receiveShadow=true;g.add(water);b.water=water;
    for(var pi=0;pi<8;pi++){var pa=pi/8*Math.PI*2+0.3;
      var pr=new THREE.Mesh(new THREE.DodecahedronGeometry(0.18+((pi*37)%10)/55),mat(0x9a86b8));
      pr.position.set(Math.cos(pa)*1.0,0.34,Math.sin(pa)*1.0);
      pr.rotation.y=pi;pr.castShadow=true;g.add(pr);}
    cyl(g,0.22,0.22,0.045,-0.36,0.47,0.26,0x2fa67e,10);
    cyl(g,0.16,0.16,0.045,0.44,0.47,-0.32,0x37b58a,10);
    cyl(g,0.13,0.13,0.045,0.18,0.47,0.5,0x2fa67e,10);
    sph(g,0.12,-0.36,0.58,0.26,0xff8fb8,0.8);
    sph(g,0.07,-0.36,0.66,0.26,0xfff3b0,1);
    cyl(g,0.03,0.05,0.92,0.82,0.78,0.58,0x2fa67e,6);
    cyl(g,0.065,0.065,0.32,0.82,1.32,0.58,0x8a5a33,7);
    cyl(g,0.025,0.04,0.7,0.68,0.66,0.72,0x37b58a,6);
    crystal(g,0.17,-0.84,0.62,-0.62,0x19d3c5);
    var pGlow=glowSprite(0x7fe8f2,2.4,0.32);pGlow.position.set(0,0.7,0);g.add(pGlow);
    var foamRing=new THREE.Mesh(new THREE.TorusGeometry(0.86,0.04,8,30),
      new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.55,depthWrite:false}));
    foamRing.rotation.x=Math.PI/2;foamRing.position.y=0.45;foamRing.userData.noTex=true;g.add(foamRing);
    [[-0.4,-0.2],[0.35,0.3],[0.05,-0.55]].forEach(function(sp){
      var spark=glowSprite(0xffffff,0.55,0.85);spark.position.set(sp[0],0.58,sp[1]);g.add(spark);
    });
    for(var rpi=0;rpi<3;rpi++){
      var ripple=new THREE.Mesh(new THREE.RingGeometry(0.42,0.5,30),
        new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.5,
          side:THREE.DoubleSide,depthWrite:false}));
      ripple.rotation.x=-Math.PI/2;
      ripple.position.set(rpi===1?0.34:-0.28,0.46,rpi===2?0.3:-0.18);
      ripple.name="aRipple";ripple.userData={ph:rpi*0.37,max:1.55};
      ripple.renderOrder=3;g.add(ripple);
    }
  }else if(b.type==="lamp"){
    contactShadow(g,0.55,0.55);
    cyl(g,0.17,0.24,0.26,0,0.13,0,0x8a76b8,9);
    cyl(g,0.05,0.075,1.42,0,0.92,0,0x4a3a6b,8);
    sph(g,0.1,0,1.18,0,0xffc21c,1);
    box(g,0.46,0.54,0.46,0,1.88,0,0xffe9a8);
    box(g,0.54,0.09,0.54,0,2.18,0,0x4a3a6b);
    box(g,0.54,0.09,0.54,0,1.58,0,0x4a3a6b);
    cone(g,0.46,0.38,0,2.42,0,0x7a2e4d,4);
    crystal(g,0.11,0,2.72,0,0xffc21c);
    var lGlow=glowSprite(0xffc98a,2.0,0.6);lGlow.position.set(0,1.88,0);g.add(lGlow);
    var pool=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.4),
      new THREE.MeshBasicMaterial({map:glowTex,color:0xffd9a0,transparent:true,opacity:0.42,
        depthWrite:false,blending:THREE.AdditiveBlending}));
    pool.rotation.x=-Math.PI/2;pool.position.y=0.04;pool.renderOrder=1;pool.userData.noTex=true;g.add(pool);
  }else if(b.type==="flower"){
    cyl(g,0.58,0.66,0.09,0,0.045,0,0x6b4a2f,14); /* soil bed */
    cyl(g,0.5,0.56,0.14,0,0.07,0,0x2f9e5e,14);
    cyl(g,0.4,0.46,0.12,0.18,0.06,0.2,0x37b58a,12);
    var fcols=[0xff8fb8,0xfff3b0,0xff6fae,0xc9b8ff,0xffffff,0xffa8c8,0xffd76e];
    for(var fi=0;fi<7;fi++){
      var fa=fi/7*Math.PI*2+0.4,fr=fi===0?0:0.34;
      var fx=Math.cos(fa)*fr,fz=Math.sin(fa)*fr;
      cyl(g,0.025,0.035,0.3,fx,0.26,fz,0x2f9e5e,6);
      sph(g,0.15,fx,0.46,fz,fcols[fi%fcols.length],0.8);
      sph(g,0.065,fx,0.55,fz,0xffd21c,1);
    }
  }else if(b.type==="fence"){
    box(g,0.14,0.78,0.14,-0.4,0.39,0,0x8a5a33);
    box(g,0.14,0.78,0.14,0.4,0.39,0,0x8a5a33);
    box(g,0.14,0.66,0.14,0,0.33,0,0x6b4a2f);
    sph(g,0.1,-0.4,0.83,0,0xffc21c,1);sph(g,0.1,0.4,0.83,0,0xffc21c,1);
    box(g,1.04,0.12,0.08,0,0.6,0,0xb08968);
    box(g,1.04,0.12,0.08,0,0.3,0,0xb08968);
    sph(g,0.3,0,0.14,0.24,0x37b58a,0.5);
    sph(g,0.1,-0.18,0.3,0.34,0xffa8c8,0.85);sph(g,0.09,0.2,0.28,0.36,0xfff3b0,0.85);
  }else if(b.type==="hill"){
    contactShadow(g,2.1,2.1);
    cyl(g,1.08,1.2,0.08,0,0.04,0,0x2f9e5e,16);
    var hill=sph(g,1.0,0,0.06,0,0x37b58a,0.64);hill.receiveShadow=true;
    sph(g,0.62,0.58,0.04,0.52,0x2fa67e,0.56);
    sph(g,0.45,-0.62,0.03,0.45,0x4fbf72,0.5);
    cyl(g,0.09,0.15,0.74,-0.26,0.92,-0.2,0x7a4a2b,7);
    var hillCanopy=new THREE.Group();hillCanopy.position.set(-0.26,1.25,-0.2);g.add(hillCanopy);b.canopy=hillCanopy;
    sph(hillCanopy,0.48,0,0.43,0,0xffa8c8,0.88);
    sph(hillCanopy,0.34,0.36,0.17,0.16,0xff8fb8,0.88);
    sph(hillCanopy,0.34,-0.29,0.2,0.34,0xffc2da,0.88);
    mergeStatic(hillCanopy);
    crystal(g,0.21,0.58,0.68,-0.58,0x19d3c5);
    sph(g,0.11,0.36,0.56,0.66,0xfff3b0,0.8);sph(g,0.1,-0.66,0.48,0.42,0xffb7d9,0.8);
    var hr=new THREE.Mesh(new THREE.DodecahedronGeometry(0.24),mat(0x9a86b8));
    hr.position.set(0.78,0.2,0.1);hr.castShadow=true;g.add(hr);
  }
  if(lv>=3&&!t.deco&&b.type!=="wall"){
    box(g,t.w-0.02,0.11,0.11,0,0.3,t.h/2-0.07,0xffc21c);
    box(g,t.w-0.02,0.11,0.11,0,0.3,-t.h/2+0.07,0xffc21c);
    box(g,0.11,0.11,t.h-0.02,t.w/2-0.07,0.3,0,0xffc21c);
    box(g,0.11,0.11,t.h-0.02,-t.w/2+0.07,0.3,0,0xffc21c);
  }
  if(lv>=5&&!t.deco&&b.type!=="wall")crystal(g,0.25,t.w/2-0.28,0.85,t.h/2-0.28,0xffd21c);
  if(lv>=2&&!t.deco&&b.type!=="wall"&&b.type!=="camp"){
    sph(g,0.09,-t.w/2+0.16,0.44,t.h/2-0.16,0xffd76e,1);
    sph(g,0.09,t.w/2-0.16,0.44,t.h/2-0.16,0xffd76e,1);
  }
  if(lv>=4&&!t.deco&&b.type!=="wall"){
    crystal(g,0.2,-t.w/2+0.3,0.66,t.h/2-0.3,acc);
    crystal(g,0.2,t.w/2-0.3,0.66,-t.h/2+0.3,0xffd21c);
  }
  /* PROPORTIONS: buildings stand tall over the NPCs. Footprint (xz) stays
     near the old size so placement/pathing visuals hold; height (y) grows
     per type — Core tallest, towers next, houses ~2.5x an NPC, walls and
     camp tents clearly above troop heads, trees/lamps above villagers. */
  var xz=s*1.08, ys=s*1.5;
  if(b.type==="core"){xz=s*1.12;ys=s*1.42;}
  else if(b.type==="tower"||b.type==="thunder"||b.type==="petalTower"){ys=s*1.34;}
  else if(b.type==="cannon"){ys=s*1.3;}
  else if(b.type==="camp"){xz=s*1.14;ys=s*1.42;}
  else if(b.type==="wall"){xz=1.02;ys=1.52;}
  else if(b.type==="tree"){xz=1.12;ys=1.32;}
  else if(b.type==="lamp"){xz=1.05;ys=1.28;}
  else if(b.type==="fence"){xz=1.02;ys=1.18;}
  else if(b.type==="flower"){xz=1.05;ys=1.05;}
  else if(b.type==="rock"){xz=1.08;ys=1.25;}
  else if(b.type==="pond"){xz=1.05;ys=1.1;}
  else if(b.type==="hill"){xz=1.05;ys=1.22;}
  else if(t.trap){xz=1.05;ys=1.15;}
  else if(b.type==="mortar"){ys=s*1.3;}
  else if(b.type==="skyCannon"||b.type==="frostTower"){ys=s*1.36;}
  else if(b.type==="windFan"||b.type==="crossbow"||b.type==="inferno"||b.type==="spellTotem"){ys=s*1.34;}
  else if(b.type==="boomTower"||b.type==="petalScatter"){ys=s*1.3;}
  else if(b.type==="hiddenSpike"){ys=s*1.22;}
  else if(b.type==="skyEagle"){xz=s*1.1;ys=s*1.36;}
  else if(b.type==="monolith"){ys=s*1.42;}
  else if(b.type==="twinArcher"||b.type==="stormWizard"){ys=s*1.34;}
  else if(b.type==="ricochet"||b.type==="flameSpitter"){ys=s*1.3;}
  else if(b.type==="multiGear"||b.type==="firecracker"){ys=s*1.32;}
  else if(b.type==="craftStation"){ys=s*1.28;}
  else if(b.type==="revengeTower"){ys=s*1.36;}
  else if(b.type==="spikyTower"){ys=s*1.26;}
  else if(b.type==="crystalVault"){ys=s*1.32;}
  else if(b.type==="paperLantern"){xz=1.05;ys=1.22;}
  else if(b.type==="sakuraStatue"){xz=1.08;ys=1.2;}
  else if(b.type==="crystalFountain"){xz=1.04;ys=1.16;}
  else if(b.type==="victoryBanner"){xz=1.05;ys=1.18;}
  g.scale.set(xz,ys,xz);
  if(b.type==="flower"||b.type==="fence"||b.type==="lamp"||b.type==="paperLantern"||
     b.type==="sakuraStatue"||b.type==="crystalFountain"||b.type==="victoryBanner")
    g.traverse(function(o){if(o.isMesh)o.castShadow=false;});
  applyTextures(g);
  if(b.crystal)b.crystal.name="aCrystal";
  if(b.flag)b.flag.name="aFlag";
  if(b.flame)b.flame.name="aFlame";
  if(b.head)b.head.name="aHead";
  if(b.spin)b.spin.name="aSpin";
  if(b.water)b.water.name="aWater";
  if(b.cart)b.cart.name="aCart";
  if(b.canopy)b.canopy.name="aCanopy";
  g.traverse(function(o){
    if(o.name==="aBanner")b.banners.push(o);
    else if(o.name==="aBubble")b.bubbles.push(o);
    else if(o.name==="aRipple")b.ripples.push(o);
  });
  mergeStatic(g,[b.crystal,b.flag,b.flame,b.head,b.spin,b.water,b.cart,b.canopy,
    b.fill,b.dummy,b.swirl,b.guard].concat(b.banners,b.bubbles,b.ripples),{ao:0});
  /* merge INSIDE animated roots too (archer figures in a head, gear teeth
     in a spin group...): the root still animates as one piece, but its
     children collapse to a few material buckets instead of 10-25 meshes.
     Nested animated parts (crystal/flame inside a head) stay separate. */
  [b.head,b.spin,b.flame,b.flag,b.swirl,b.fill,b.water,b.canopy].forEach(function(root){
    if(root&&root.children&&root.children.length)
      mergeStatic(root,[b.crystal,b.flame,b.flag].filter(function(x){return x&&x!==root;}),{ao:0});
  });
  shadeRemaining(g,{ao:0});
  /* perf: 1x1 things (walls, lamps, fences, traps, small deco) keep only
     their baked contact shadow — real shadow casting is reserved for
     large buildings/trees, which is where it actually reads on screen */
  if(t.w<=1&&t.h<=1)g.traverse(function(o){if(o.isMesh)o.castShadow=false;});
  else g.traverse(function(o){
    /* small detail meshes (studs, rings, banners...) don't cast: only
       meshes with real height/footprint contribute a readable shadow */
    if(!o.isMesh||!o.castShadow||!o.geometry)return;
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
    var bb=o.geometry.boundingBox;
    var bh=(bb.max.y-bb.min.y)*Math.abs(o.scale.y);
    var bw=Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z);
    if(bh<0.85&&bw<1.5)o.castShadow=false;
  });
  convertGlowsToPoints(g,b);
  g.traverse(function(o){if(o.geometry)o.geometry.userData.shared=true;});
  return g;
}
/* template cache: build each model once, clone after (fast rebuilds) */
var modelCache={};
function buildModel(b){
  var key=b.type+"|"+b.level+"|"+(b.type==="tree"?b.id%3:0)+"|"+(defMode(b)||"")+
    "|"+(craftedKindOf(b)||"")+"|"+(b.type==="revengeTower"?(b.revengeStacks||0):"");
  if(!modelCache[key])modelCache[key]=buildModelFresh(b);
  var g=modelCache[key].clone(true);
  b.smokes=[];b.crystal=null;b.flag=null;b.flame=null;b.head=null;b.water=null;
  b.cart=null;b.canopy=null;b.fill=null;b.dummy=null;b.swirl=null;b.guard=null;b.spin=null;
  b.bubbles=[];b.ripples=[];b.banners=[];b.glows=[];b.glowMat=null;
  g.traverse(function(o){
    o.userData.buildingId=b.id;
    if(o.isSprite)o.material=o.material.clone();
    if(o.name==="aSmoke"){o.visible=false;
      b.smokes.push({sp:o,x:o.userData.x,y:o.userData.y,z:o.userData.z,off:o.userData.off});}
    else if(o.name==="aCrystal")b.crystal=o;
    else if(o.name==="aFlag")b.flag=o;
    else if(o.name==="aFlame")b.flame=o;
    else if(o.name==="aHead")b.head=o;
    else if(o.name==="aSpin")b.spin=o;
    else if(o.name==="aWater")b.water=o;
    else if(o.name==="aCart")b.cart=o;
    else if(o.name==="aCanopy")b.canopy=o;
    else if(o.name==="aFill"){b.fill=o;
      if(o.userData.baseScaleY===undefined){
        o.userData.baseScaleX=o.scale.x;o.userData.baseScaleY=o.scale.y;o.userData.baseScaleZ=o.scale.z;
        o.userData.baseY=o.position.y;}}
    else if(o.name==="aDummy")b.dummy=o;
    else if(o.name==="aSwirl")b.swirl=o;
    else if(o.name==="aGuard")b.guard=o;
    else if(o.name==="aBubble")b.bubbles.push(o);
    else if(o.name==="aRipple"){o.material=o.material.clone();b.ripples.push(o);}
    else if(o.name==="aBanner")b.banners.push(o);
    if(o.isPoints&&o.name==="aGlowPoints"){
      o.material=o.material.clone();b.glowMat=o.material;}
  });
  if(b.guard){
    b.guardArmR=b.guard.getObjectByName("armR")||null;
    b.guardArmL=b.guard.getObjectByName("armL")||null;
    b.guardHead=b.guard.getObjectByName("headG")||null;
    b.guardBaseY=b.guard.position.y;
  }
  if(b.head){b.headBase={x:b.head.position.x,z:b.head.position.z};b.headYaw=0;}
  b.defTarget=null;
  return g;
}

/* hp / progress bars + bubbles */
var barBgTex=null, barBgMat=null, barGeoCache={};
function makeBar(color,w){
  if(!barBgTex){
    /* white outline + dark track in one texture: same look, one less
       draw call per visible bar */
    var c=document.createElement("canvas");c.width=128;c.height=36;
    var g2=c.getContext("2d");
    g2.fillStyle="rgba(255,255,255,0.92)";
    if(g2.roundRect){g2.beginPath();g2.roundRect(1,1,126,34,9);g2.fill();}
    else g2.fillRect(0,0,128,36);
    g2.fillStyle="rgba(26,15,51,0.88)";
    if(g2.roundRect){g2.beginPath();g2.roundRect(6,7,116,22,6);g2.fill();}
    else g2.fillRect(6,7,116,22);
    barBgTex=new THREE.CanvasTexture(c);
    barBgTex.colorSpace=THREE.SRGBColorSpace;
    barBgMat=new THREE.MeshBasicMaterial({map:barBgTex,transparent:true,depthWrite:false});
  }
  var grp=new THREE.Group();
  var bgKey="bg"+w, fgKey="fg"+w;
  if(!barGeoCache[bgKey])barGeoCache[bgKey]=new THREE.PlaneGeometry(w+0.09,0.32);
  if(!barGeoCache[fgKey]){
    barGeoCache[fgKey]=new THREE.PlaneGeometry(w-0.05,0.18);
    barGeoCache[fgKey].translate((w-0.05)/2,0,0);
  }
  var bg=new THREE.Mesh(barGeoCache[bgKey],barBgMat);
  bg.renderOrder=10;
  var fg=new THREE.Mesh(barGeoCache[fgKey],
    new THREE.MeshBasicMaterial({color:color,transparent:true,depthWrite:false}));
  fg.renderOrder=11;
  fg.position.set(-(w-0.05)/2,0,0.01);
  grp.add(bg);grp.add(fg);grp.visible=false;grp.renderOrder=10;
  grp.userData.fg=fg;
  return grp;
}
var bubbleTexCache={};
function bubbleSprite(kind){
  if(bubbleTexCache[kind]){
    var cached=new THREE.Sprite(new THREE.SpriteMaterial({map:bubbleTexCache[kind],transparent:true,depthWrite:false}));
    cached.scale.set(0.95,0.95,1);cached.visible=false;return cached;
  }
  var c=document.createElement("canvas");c.width=c.height=288;
  var g=c.getContext("2d");g.scale(3,3);
  g.beginPath();g.arc(48,44,34,0,Math.PI*2);
  g.fillStyle="rgba(255,252,245,0.96)";g.fill();
  g.lineWidth=5;g.strokeStyle=kind==="gold"?"#e08a00":kind==="dark"?"#7b2e8f":"#e02b8f";g.stroke();
  g.beginPath();g.moveTo(38,74);g.lineTo(48,92);g.lineTo(58,74);g.closePath();
  g.fillStyle="rgba(255,252,245,0.96)";g.fill();
  if(kind==="gold"){
    g.beginPath();g.arc(48,44,19,0,Math.PI*2);g.fillStyle="#ffc21c";g.fill();
    g.lineWidth=4;g.strokeStyle="#d98a00";g.stroke();
    g.fillStyle="#a86a00";g.font="900 24px Trebuchet MS";g.textAlign="center";g.textBaseline="middle";g.fillText("G",48,46);
  }else if(kind==="dark"){
    g.beginPath();g.moveTo(48,20);g.lineTo(66,44);g.lineTo(48,70);g.lineTo(30,44);g.closePath();
    g.fillStyle="#7b2e8f";g.fill();g.lineWidth=3;g.strokeStyle="#2a1040";g.stroke();
    g.beginPath();g.moveTo(48,20);g.lineTo(56,44);g.lineTo(48,70);g.lineTo(40,44);g.closePath();
    g.fillStyle="#b07fe8";g.fill();
  }else{
    g.beginPath();g.moveTo(48,22);g.bezierCurveTo(66,44,68,54,60,64);g.bezierCurveTo(53,72,43,72,36,64);g.bezierCurveTo(28,54,30,44,48,22);
    g.fillStyle="#ff4fa3";g.fill();g.lineWidth=3;g.strokeStyle="#c2187a";g.stroke();
  }
  var btex=new THREE.CanvasTexture(c);btex.colorSpace=THREE.SRGBColorSpace;btex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  bubbleTexCache[kind]=btex;
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:btex,transparent:true,depthWrite:false}));
  sp.scale.set(0.95,0.95,1);sp.visible=false;
  return sp;
}
function hammerMesh(){
  var g=new THREE.Group();
  var h=cyl(g,0.05,0.05,0.85,0,0,0,0x8a5a33,6);h.rotation.z=0.7;
  var head=box(g,0.55,0.26,0.26,-0.3,0.34,0,0x9aa4b8);head.rotation.z=0.7;
  g.visible=false;return g;
}
var barHeight={core:6.35,tower:5.75,thunder:5.95,cannon:2.75,barracks:4.15,camp:2.65,wall:2.35,pond:1.45,lamp:3.95,flower:1.0,fence:1.65,hill:3.0,tree:3.95,goldMine:4.25,elixirCol:4.6,goldStore:4.35,elixirStore:4.35,hut:3.85,rock:1.7,lab:4.3,spellForge:4.3,guildHall:5.1,mortar:2.9,skyCannon:3.6,frostTower:5.25,petalTower:5.1,crystalVault:4.45,bomb:1.1,spring:1.0,crystalTrap:1.3,skyMine:2.15,paperLantern:2.45,sakuraStatue:2.65,crystalFountain:3.05,victoryBanner:3.35,darkDrill:4.3,darkVault:4.45,heroHall:5.2,workshop:4.6,blacksmith:4.1,helperHut:3.7,petHouse:3.8,guardianShrine:4.6,darkBarracks:4.9,squadBarracks:4.9,darkSpellForge:3.9,windFan:5.0,hiddenSpike:3.1,boomTower:4.6,crossbow:5.2,inferno:5.4,petalScatter:4.7,spellTotem:5.6,skyEagle:6.2,monolith:6.4,airBurst:1.5,giantBoom:1.9,skeletonBell:1.8,tornadoJar:1.8,gigaBomb:2.3,twinArcher:5.3,ricochet:4.2,multiGear:4.9,flameSpitter:4.3,craftStation:4.4,revengeTower:5.4,stormWizard:6.4,spikyTower:3.9,firecracker:5.0,sakuraArch:2.5,crystalCluster:1.5,moonGate:3.3,petalBench:1.3,skyWell:2.9,trophyStatue:1.9,mushroomRing:1.1,snowPine:3.0,pumpkinPatch:1.1,birthdayCake:1.9,rainbowBridge:1.3,dragonStatue:2.5,koiPond:1.2,skyWindmill:3.0,starObservatory:2.6};
function buildingBarY(b){
  var y=barHeight[b.type]||2.6;
  if(b.type==="core")y+=Math.max(0,b.level-2)*0.55+Math.max(0,b.level-5)*0.45;
  return y;
}
function attachOverlays(b){
  var t=TYPES[b.type], c=buildingCenter(b);
  var y=buildingBarY(b);
  b.bar=makeBar(0x2ee6a8,Math.max(1.1,t.w*0.62));
  b.bar.position.set(c.x,y,c.z); worldGroup.add(b.bar);
  b.progBar=makeBar(0xffc21c,Math.max(1.1,t.w*0.62));
  b.progBar.position.set(c.x,y,c.z); worldGroup.add(b.progBar);
  if(t.prod){b.bubble=bubbleSprite(t.prod);b.bubble.position.set(c.x,y+0.35,c.z);worldGroup.add(b.bubble);}
  b.hammer=null;
}

