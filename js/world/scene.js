/* Aoi Kingdom — Three.js setup, day/night theme, procedural textures
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ============================== THREE SETUP ============================== */
var container=document.getElementById("scene");
var renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFShadowMap; renderer.shadowMap.autoUpdate=false; renderer.shadowMap.needsUpdate=true;
if(THREE.SRGBColorSpace!==undefined)renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
container.appendChild(renderer.domElement);

var scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xcfe9f8,150,320);
var camera=new THREE.PerspectiveCamera(33,1,0.1,640);
var camTarget=new THREE.Vector3(0.8,0,3.2), camDist=44; var shake=0;
function homeDist(){return window.innerWidth<window.innerHeight?42:34;}
function battleDist(){return window.innerWidth<window.innerHeight?46:38;}
/* Zoom range: one big building up close, the WHOLE island zoomed out (even in portrait).
   The island's screen-width diagonal is ~62 units, so max distance depends on
   aspect — portrait phones need to pull back further. */
function camAspect(){return Math.max(0.3,window.innerWidth/Math.max(1,window.innerHeight));}
function minCamDist(){return Math.max(10,Math.min(21,5.5/(0.592*camAspect())));}
function maxCamDist(){return Math.max(64,Math.min(255,68/(0.592*camAspect())));}
function clampCamDist(d){return Math.max(minCamDist(),Math.min(maxCamDist(),d));}
/* Pan edges: zoomed in you can reach the island corners; zoomed out the
   camera stays near the centre (the whole island is already visible). */
function panBound(){return Math.max(3,Math.min(20.5,25-camDist*0.095));}
var CAM_DIR=new THREE.Vector3(0.74,0.82,0.74).normalize();
function applyCamera(){
  scene.fog.near=camDist+95;scene.fog.far=camDist+260;
  camera.position.copy(camTarget).addScaledVector(CAM_DIR,camDist);
  if(shake>0.002){
    camera.position.x+=(Math.random()-0.5)*shake;
    camera.position.y+=(Math.random()-0.5)*shake*0.7;
    camera.position.z+=(Math.random()-0.5)*shake;
  }
  camera.lookAt(camTarget.x,0,camTarget.z);
}
var hemi=new THREE.HemisphereLight(0xd6efff,0x3f8f57,0.78); scene.add(hemi);
var sun=new THREE.DirectionalLight(0xfff0d2,2.9);
sun.position.set(24,38,14); sun.castShadow=true;
sun.shadow.mapSize.set(768,768);
sun.shadow.camera.left=-27;sun.shadow.camera.right=27;sun.shadow.camera.top=27;sun.shadow.camera.bottom=-27;
sun.shadow.camera.far=130; sun.shadow.bias=-0.0006;
scene.add(sun);
var rim=new THREE.DirectionalLight(0xffc2da,0.5); rim.position.set(-16,10,-18); scene.add(rim);
var fill=new THREE.DirectionalLight(0xbfe3ff,0.3); fill.position.set(-8,14,22); scene.add(fill);

/* ---------- Phase 3 day/night theme (smooth blend, raids stay readable) ---------- */
var THEME_DAY={fog:new THREE.Color(0xcfe9f8),hemiSky:new THREE.Color(0xd6efff),
  hemiGround:new THREE.Color(0x3f8f57),sun:new THREE.Color(0xfff0d2),rim:new THREE.Color(0xffc2da)};
var THEME_NIGHT={fog:new THREE.Color(0x232f63),hemiSky:new THREE.Color(0x5a6fc0),
  hemiGround:new THREE.Color(0x1e3a34),sun:new THREE.Color(0xaac8ff),rim:new THREE.Color(0x8a7ae0)};
var skyStars=null, skyMoonGlow=null, skyMoonDisc=null, sunGlowRef=null, sunCoreRef=null;
var fireflies=null, fireflyData=[], waterfallFoam=[];
function themeIsNight(){
  if(themeMode==="night")return true;
  if(themeMode==="day")return false;
  var h=new Date().getHours()+new Date().getMinutes()/60;
  return h>=18.5||h<6.5; /* AUTO: night 6:30 PM - 6:30 AM local time */
}
function applyTheme(dt,instant){
  nightTarget=themeIsNight()?1:0;
  var _scen=(typeof S!=="undefined"&&S&&S.collections)?SCENERIES[sceneryId()]:null;
  if(_scen&&_scen.forceNight)nightTarget=1;
  if(instant)nightFactor=nightTarget;
  else if(Math.abs(nightFactor-nightTarget)>0.001){
    var step=(dt||0.016)*0.85; /* ~1.2s smooth transition */
    nightFactor+=Math.max(-step,Math.min(step,nightTarget-nightFactor));
  }
  /* raids keep readable brightness: cap the night blend in battle */
  var nf=(typeof mode!=="undefined"&&mode==="attack")?Math.min(nightFactor,0.55):nightFactor;
  scene.fog.color.copy(THEME_DAY.fog).lerp(THEME_NIGHT.fog,nf);
  hemi.color.copy(THEME_DAY.hemiSky).lerp(THEME_NIGHT.hemiSky,nf);
  hemi.groundColor.copy(THEME_DAY.hemiGround).lerp(THEME_NIGHT.hemiGround,nf);
  hemi.intensity=0.86-0.16*nf; /* night readability floor */
  sun.color.copy(THEME_DAY.sun).lerp(THEME_NIGHT.sun,nf);
  sun.intensity=3.0-1.05*nf;
  rim.color.copy(THEME_DAY.rim).lerp(THEME_NIGHT.rim,nf);
  rim.intensity=0.5+0.35*nf;
  fill.intensity=0.34-0.02*nf;
  renderer.toneMappingExposure=1.18+0.04*nf;
  /* DOM writes only when the rounded value actually changes (per-frame
     style/attribute churn keeps the page from ever settling) */
  var skyOp=Math.round(nightFactor*50)/50;
  if(applyTheme._skyOp!==skyOp){
    applyTheme._skyOp=skyOp;
    var sky=document.getElementById("nightSky");
    if(sky)sky.style.opacity=skyOp;
    var loader=document.getElementById("loader");
    if(loader)loader.classList.toggle("night",nightFactor>0.5);
  }
  if(sunGlowRef){sunGlowRef.material.opacity=0.95*(1-nightFactor);
    sunGlowRef.visible=nightFactor<0.98;}
  if(sunCoreRef){sunCoreRef.material.opacity=0.95*(1-nightFactor);
    sunCoreRef.visible=nightFactor<0.98;}
  if(skyMoonGlow){skyMoonGlow.material.opacity=0.85*nightFactor;
    skyMoonGlow.visible=nightFactor>0.02;}
  if(skyMoonDisc){skyMoonDisc.material.opacity=nightFactor;
    skyMoonDisc.visible=nightFactor>0.02;}
  if(skyStars){skyStars.material.opacity=0.95*nightFactor;
    skyStars.visible=nightFactor>0.03;}
  if(fireflies){
    var ffOn=nightFactor>0.05&&qualityMode!=="low"&&qualityStep<2&&mode==="home";
    fireflies.visible=ffOn;
    if(ffOn)fireflies.material.opacity=0.9*nightFactor;
  }
  if(petals)petals.material.opacity=0.92-0.25*nf;
  if(_scen&&_scen.fog){
    scene.fog.color.setHex(_scen.fog);
    hemi.color.setHex(_scen.hemiSky);hemi.groundColor.setHex(_scen.hemiGround);
    sun.color.setHex(_scen.sun);
  }
  updateThemeButton();
}
function setThemeMode(m,announce){
  themeMode=m;saveGame();applyTheme(0,false);
  if(announce){
    if(themeIsNight())SFX.themeNight();else SFX.themeDay();
    flashToast(m==="auto"?"Theme: AUTO — follows your clock ("+(themeIsNight()?"night now":"day now")+").":
      m==="night"?"Theme: NIGHT — lamps, crystals and fireflies glow!":
      "Theme: DAY — bright sakura sunshine!");
  }
}
function cycleTheme(){
  setThemeMode(themeMode==="day"?"night":themeMode==="night"?"auto":"day",true);
}
function updateThemeButton(){
  var label=themeMode==="auto"?"AUTO":themeMode==="night"?"NIGHT":"DAY";
  var icon=themeMode==="auto"?"◐":themeIsNight()?"🌙":"☀️";
  var key=icon+label;
  if(updateThemeButton._key===key)return;
  updateThemeButton._key=key;
  var b=document.getElementById("themeBtn");if(!b)return;
  b.innerHTML=icon+"<small>"+label+"</small>";
  b.setAttribute("aria-label","Theme: "+label+". Tap to change day, night or auto.");
}

var matCache={};
function mat(color,rough,metal,emissive){
  var key=color+"|"+(rough||0.8)+"|"+(metal||0)+"|"+(emissive||0);
  if(!matCache[key]){
    matCache[key]=new THREE.MeshStandardMaterial({color:color,roughness:rough==null?0.8:rough,metalness:metal||0,
      emissive:emissive||0x000000,emissiveIntensity:emissive?0.85:0,flatShading:true});
  }
  return matCache[key];
}

/* ---------- procedural textures (canvas, no downloads) ---------- */
var TEXTURES={}, texMatCache={}, glowTex=null, smokeTex=null, waterfallTex=null, shadowTex=null;
function canvasTex(size,draw,rx,ry){
  var c=document.createElement("canvas");c.width=c.height=size;
  draw(c.getContext("2d"),size);
  var tex=new THREE.CanvasTexture(c);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.repeat.set(rx||1,ry||1);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=Math.min(qualityMode==="low"?2:4,renderer.capabilities.getMaxAnisotropy());
  tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;
  return tex;
}
function speckle(g,size,n,colors,rMin,rMax){
  for(var i=0;i<n;i++){
    g.fillStyle=colors[i%colors.length];
    var r=rMin+Math.random()*(rMax-rMin);
    g.beginPath();g.arc(Math.random()*size,Math.random()*size,r,0,7);g.fill();
  }
}
function initTextures(){
  if(TEXTURES.wood)return;
  function blob(g,x,y,r,color){
    var gr=g.createRadialGradient(x,y,1,x,y,r);
    gr.addColorStop(0,color);gr.addColorStop(1,"rgba(255,255,255,0)");
    g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();
  }
  /* clean painted game textures: bold shapes, soft shading, NO speckle noise */
  TEXTURES.wood=canvasTex(512,function(g,S){
    g.fillStyle="#f2e0c2";g.fillRect(0,0,S,S);
    var rows=4,rh=S/rows;
    for(var r=0;r<rows;r++){
      g.fillStyle="rgba(150,100,50,"+(0.04+((r*37)%10)/90)+")";g.fillRect(0,r*rh,S,rh);
      for(var i=0;i<3;i++){ // a few bold grain curves per plank
        g.strokeStyle="rgba(122,74,32,0.46)";g.lineWidth=4.5;g.lineCap="round";
        var y=r*rh+rh*(0.25+0.25*i)+(r%2)*6;
        g.beginPath();g.moveTo(6,y);
        g.bezierCurveTo(S*0.3,y-7,S*0.65,y+7,S-6,y-3);g.stroke();
      }
      if(r%2===0){ // knot
        var kx=S*(0.3+0.18*r),ky=r*rh+rh/2;
        g.strokeStyle="rgba(115,70,32,0.55)";g.lineWidth=4;
        g.beginPath();g.ellipse(kx,ky,13,8,0,0,7);g.stroke();
        g.fillStyle="rgba(115,70,32,0.5)";
        g.beginPath();g.ellipse(kx,ky,5,3.4,0,0,7);g.fill();
      }
      g.fillStyle="rgba(84,50,20,0.8)";g.fillRect(0,r*rh,S,6);
      g.fillStyle="rgba(255,252,240,0.55)";g.fillRect(0,r*rh+6,S,4);
      g.fillStyle="rgba(84,50,20,0.35)";g.fillRect(0,(r+1)*rh-8,S,8);
      g.fillStyle="rgba(70,45,25,0.75)"; // nails
      g.beginPath();g.arc(20,r*rh+rh/2,4.5,0,7);g.fill();
      g.beginPath();g.arc(S-20,r*rh+rh/2,4.5,0,7);g.fill();
    }
  },1,1);
  TEXTURES.bark=canvasTex(512,function(g,S){
    g.fillStyle="#e8d5ba";g.fillRect(0,0,S,S);
    for(var i=0;i<8;i++){
      g.fillStyle=i%2?"rgba(125,80,42,0.20)":"rgba(255,246,228,0.20)";
      g.fillRect(i*S/8,0,S/8,S);
    }
    for(var j=0;j<10;j++){
      g.strokeStyle="rgba(95,58,28,0.5)";g.lineWidth=5;g.lineCap="round";
      var x=(j+0.5)*S/10+((j*53)%17)-8;
      g.beginPath();g.moveTo(x,-6);
      g.bezierCurveTo(x+10,S*0.33,x-10,S*0.66,x+6,S+6);g.stroke();
    }
    blob(g,S*0.3,S*0.4,90,"rgba(140,95,50,0.16)");
    blob(g,S*0.75,S*0.75,80,"rgba(255,248,232,0.2)");
  },1,1);
  TEXTURES.plaster=canvasTex(512,function(g,S){
    g.fillStyle="#fbf4e6";g.fillRect(0,0,S,S);
    blob(g,S*0.28,S*0.3,150,"rgba(232,205,165,0.35)");
    blob(g,S*0.74,S*0.62,170,"rgba(240,218,182,0.3)");
    blob(g,S*0.55,S*0.18,110,"rgba(255,255,255,0.5)");
    var gr=g.createLinearGradient(0,S*0.78,0,S);
    gr.addColorStop(0,"rgba(160,120,80,0)");gr.addColorStop(1,"rgba(150,108,68,0.34)");
    g.fillStyle=gr;g.fillRect(0,S*0.78,S,S*0.22);
  },1,1);
  function blockDraw(rows,cols,mortar){
    return function(g,S){
      g.fillStyle=mortar;g.fillRect(0,0,S,S);
      var rh=S/rows,cw=S/cols,gap=7;
      for(var r=0;r<rows;r++){
        var off=(r%2)*cw/2;
        for(var cix=-1;cix<cols+1;cix++){
          var x=cix*cw+off,y=r*rh;
          var v=((r*31+cix*17)%10)/10;
          g.fillStyle="rgb("+(216+v*30|0)+","+(204+v*26|0)+","+(232+v*18|0)+")";
          g.beginPath();
          if(g.roundRect)g.roundRect(x+gap/2,y+gap/2,cw-gap,rh-gap,10);
          else g.rect(x+gap/2,y+gap/2,cw-gap,rh-gap);
          g.fill();
          g.fillStyle="rgba(255,255,255,0.55)";g.fillRect(x+gap/2+4,y+gap/2+3,cw-gap-8,5);
          g.fillStyle="rgba(62,42,102,0.42)";g.fillRect(x+gap/2+4,y+rh-gap/2-9,cw-gap-8,6);
          g.fillStyle="rgba(62,42,102,0.30)";g.fillRect(x+cw-gap/2-9,y+gap/2+4,6,rh-gap-8);
          blob(g,x+cw*0.32,y+rh*0.36,cw*0.34,"rgba(255,255,255,0.20)");
        }
      }
    };
  }
  TEXTURES.stone=canvasTex(512,blockDraw(3,2,"#6e5896"),2,1);
  TEXTURES.brick=canvasTex(512,blockDraw(4,2,"#5f4a8c"),1,1);
  TEXTURES.rock=canvasTex(512,function(g,S){
    g.fillStyle="#e6ddf2";g.fillRect(0,0,S,S);
    var tones=["rgba(150,125,195,0.30)","rgba(120,95,170,0.28)","rgba(185,165,220,0.32)","rgba(105,82,155,0.24)"];
    for(var i=0;i<15;i++){
      var x=((i*137)%S),y=((i*211)%S),r=62+((i*67)%80);
      g.fillStyle=tones[i%tones.length];
      g.beginPath();
      for(var k=0;k<6;k++){
        var a=k/6*Math.PI*2+i, rr=r*(0.72+((i+k*13)%10)/26);
        var px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr*0.8;
        if(k===0)g.moveTo(px,py);else g.lineTo(px,py);
      }
      g.closePath();g.fill();
    }
    blob(g,S*0.3,S*0.26,150,"rgba(255,255,255,0.28)");
    blob(g,S*0.78,S*0.8,170,"rgba(80,60,130,0.16)");
    g.strokeStyle="rgba(85,65,130,0.4)";g.lineWidth=4;g.lineCap="round";
    for(var j=0;j<4;j++){
      var cx=S*(0.2+0.2*j),cy=S*(0.25+0.16*j);
      g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+26,cy+52);g.lineTo(cx+8,cy+96);g.stroke();
    }
  },2,2);
  TEXTURES.roof=canvasTex(512,function(g,S){
    g.fillStyle="#efe7f2";g.fillRect(0,0,S,S);
    var rows=4,rh=S/rows,cols=5,cw=S/cols;
    for(var r=rows-1;r>=0;r--){
      var off=(r%2)*cw/2;
      for(var cix=-1;cix<cols+1;cix++){
        var x=cix*cw+off,y=r*rh;
        var v=((r*23+cix*11)%10)/10;
        g.fillStyle="rgb("+(232+v*16|0)+","+(222+v*14|0)+","+(238+v*10|0)+")";
        g.beginPath();
        g.moveTo(x+3,y);
        g.lineTo(x+cw-3,y);
        g.lineTo(x+cw-3,y+rh-16);
        g.quadraticCurveTo(x+cw/2,y+rh+12,x+3,y+rh-16);
        g.closePath();g.fill();
        g.strokeStyle="rgba(58,36,92,0.72)";g.lineWidth=6;g.stroke();
        g.fillStyle="rgba(255,255,255,0.5)";g.fillRect(x+8,y+4,cw-16,5);
        g.fillStyle="rgba(58,36,92,0.36)";
        g.beginPath();g.ellipse(x+cw/2,y+rh-8,cw/2-6,9,0,0,Math.PI);g.fill();
      }
    }
  },2,2);
  TEXTURES.fabric=canvasTex(256,function(g,S){
    g.fillStyle="#f8f2ec";g.fillRect(0,0,S,S);
    for(var i=0;i<4;i++){
      g.fillStyle=i%2?"rgba(120,82,112,0.34)":"rgba(255,255,255,0.30)";
      g.fillRect(i*S/4,0,S/4,S);
      g.fillStyle="rgba(90,60,88,0.55)";g.fillRect(i*S/4,0,4,S);
      g.fillStyle="rgba(255,255,255,0.65)";
      for(var st=8;st<S;st+=22)g.fillRect(i*S/4+7,st,3,9);
    }
    g.fillStyle="rgba(96,64,94,0.5)";g.fillRect(0,S-16,S,7);
    g.fillStyle="rgba(255,255,255,0.4)";g.fillRect(0,10,S,5);
    blob(g,S*0.35,S*0.3,80,"rgba(255,255,255,0.35)");
  },2,1);
  TEXTURES.blossom=canvasTex(512,function(g,S){
    g.fillStyle="#ffe9f3";g.fillRect(0,0,S,S);
    var pinks=["rgba(255,155,200,0.5)","rgba(255,190,220,0.55)","rgba(222,84,150,0.45)","rgba(255,220,238,0.6)"];
    for(var i=0;i<30;i++){
      blob(g,((i*149)%S),((i*197)%S),46+((i*61)%58),pinks[i%pinks.length]);
    }
    for(var j=0;j<36;j++){
      g.fillStyle=j%3?"rgba(255,255,255,0.85)":"rgba(230,80,150,0.55)";
      g.beginPath();g.arc((j*113)%S,(j*167)%S,3.4,0,7);g.fill();
    }
  },2,2);
  TEXTURES.gold=canvasTex(512,function(g,S){
    var gr=g.createLinearGradient(0,0,S,S);
    gr.addColorStop(0,"#fff6d8");gr.addColorStop(0.4,"#ffe9a0");gr.addColorStop(0.58,"#fffdf0");
    gr.addColorStop(0.78,"#ffd76e");gr.addColorStop(1,"#fff0bc");
    g.fillStyle=gr;g.fillRect(0,0,S,S);
    g.save();g.translate(S/2,S/2);g.rotate(-0.6);
    g.fillStyle="rgba(255,255,255,0.55)";g.fillRect(-S,-S*0.16,S*2,S*0.13);
    g.fillStyle="rgba(215,140,0,0.20)";g.fillRect(-S,S*0.22,S*2,S*0.1);
    g.restore();
    blob(g,S*0.3,S*0.28,110,"rgba(255,255,255,0.5)");
    for(var gi=0;gi<8;gi++){ /* dome segment seams */
      g.fillStyle="rgba(160,95,0,0.30)";g.fillRect(gi*S/8,0,4,S);
      g.fillStyle="rgba(255,255,255,0.45)";g.fillRect(gi*S/8+4,0,3,S);
    }
    g.fillStyle="rgba(160,95,0,0.22)";g.fillRect(0,S*0.62,S,5);
  },1,1);
  TEXTURES.liquid=canvasTex(512,function(g,S){
    var gr=g.createLinearGradient(0,0,0,S);
    gr.addColorStop(0,"#ffe9f5");gr.addColorStop(0.45,"#ffc9e6");gr.addColorStop(1,"#ff9fd2");
    g.fillStyle=gr;g.fillRect(0,0,S,S);
    blob(g,S*0.3,S*0.22,130,"rgba(255,255,255,0.55)");
    for(var i=0;i<13;i++){
      var x=((i*127)%S),y=((i*181)%S),r=7+((i*29)%13);
      g.strokeStyle="rgba(255,255,255,0.8)";g.lineWidth=3;
      g.beginPath();g.arc(x,y,r,0,7);g.stroke();
      g.fillStyle="rgba(255,255,255,0.9)";
      g.beginPath();g.arc(x-r*0.35,y-r*0.35,r*0.26,0,7);g.fill();
    }
    g.fillStyle="rgba(255,255,255,0.4)";g.fillRect(S*0.13,0,S*0.09,S);
  },1,1);
  TEXTURES.window=canvasTex(256,function(g,S){
    g.fillStyle="#6b4423";g.fillRect(0,0,S,S);
    var gr=g.createRadialGradient(S/2,S*0.42,8,S/2,S/2,S*0.66);
    gr.addColorStop(0,"#fff8d0");gr.addColorStop(0.55,"#ffd76e");gr.addColorStop(1,"#f5a623");
    g.fillStyle=gr;g.fillRect(14,14,S-28,S-28);
    g.fillStyle="#6b4423";g.fillRect(S/2-6,14,12,S-28);g.fillRect(14,S/2-6,S-28,12);
    g.strokeStyle="rgba(255,255,255,0.75)";g.lineWidth=7;g.lineCap="round";
    g.beginPath();g.moveTo(30,S-40);g.lineTo(S*0.42,28);g.stroke();
    g.strokeStyle="rgba(255,255,255,0.4)";g.lineWidth=4;
    g.beginPath();g.moveTo(58,S-30);g.lineTo(S*0.56,34);g.stroke();
  },1,1);
  TEXTURES.door=canvasTex(256,function(g,S){
    g.fillStyle="#9c683c";g.fillRect(0,0,S,S);
    for(var i=0;i<4;i++){
      g.fillStyle=i%2?"rgba(255,230,200,0.10)":"rgba(80,48,20,0.10)";
      g.fillRect(i*S/4,0,S/4,S);
      g.fillStyle="rgba(62,36,14,0.75)";g.fillRect(i*S/4,0,5,S);
      g.strokeStyle="rgba(90,55,25,0.4)";g.lineWidth=3.4;g.lineCap="round";
      var x=i*S/4+S/8;
      g.beginPath();g.moveTo(x,10);g.bezierCurveTo(x-7,S*0.35,x+7,S*0.65,x-3,S-10);g.stroke();
    }
    g.fillStyle="#45455e";g.fillRect(0,S*0.15,S,13);g.fillRect(0,S*0.79,S,13);
    g.fillStyle="rgba(255,255,255,0.35)";g.fillRect(0,S*0.15,S,3);g.fillRect(0,S*0.79,S,3);
    g.fillStyle="#d7e0f0";
    [0.18,0.5,0.82].forEach(function(f){
      g.beginPath();g.arc(S*f,S*0.15+6.5,5,0,7);g.fill();
      g.beginPath();g.arc(S*f,S*0.79+6.5,5,0,7);g.fill();
    });
    g.strokeStyle="#ffc21c";g.lineWidth=7;
    g.beginPath();g.arc(S*0.8,S*0.53,12,0,7);g.stroke();
    g.fillStyle="#e08a00";g.beginPath();g.arc(S*0.8,S*0.44,6,0,7);g.fill();
  },1,1);
  TEXTURES.grassPatch=canvasTex(512,function(g,S){
    g.fillStyle="#eef9ec";g.fillRect(0,0,S,S);
    var greens=["rgba(90,190,110,0.4)","rgba(60,165,90,0.36)","rgba(140,220,150,0.42)"];
    for(var i=0;i<22;i++)blob(g,((i*151)%S),((i*193)%S),52+((i*57)%60),greens[i%3]);
    for(var j=0;j<20;j++){
      g.fillStyle=j%3===0?"rgba(255,170,210,0.95)":j%3===1?"rgba(255,240,170,0.95)":"rgba(255,255,255,0.95)";
      g.beginPath();g.arc((j*131)%S,(j*179)%S,4,0,7);g.fill();
    }
  },2,2);
  TEXTURES.water=canvasTex(512,function(g,S){
    var gr=g.createLinearGradient(0,0,S,S);
    gr.addColorStop(0,"#9df0f7");gr.addColorStop(0.5,"#3fc6e2");gr.addColorStop(1,"#8fe8f5");
    g.fillStyle=gr;g.fillRect(0,0,S,S);
    blob(g,S*0.3,S*0.28,150,"rgba(255,255,255,0.4)");
    g.strokeStyle="rgba(255,255,255,0.65)";g.lineWidth=5;g.lineCap="round";
    for(var i=0;i<9;i++){
      var y=S*(0.14+0.1*i),x=((i*173)%S)*0.8,w=52+((i*41)%50);
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w/2,y-11,x+w,y);g.stroke();
    }
  },1,1);
  TEXTURES.metal=canvasTex(256,function(g,S){
    var gr=g.createLinearGradient(0,0,0,S);
    gr.addColorStop(0,"#f2f5fa");gr.addColorStop(0.5,"#dde4f0");gr.addColorStop(1,"#c3cede");
    g.fillStyle=gr;g.fillRect(0,0,S,S);
    g.fillStyle="rgba(255,255,255,0.6)";g.fillRect(0,S*0.16,S,S*0.1);
    g.fillStyle="rgba(100,115,145,0.28)";g.fillRect(0,S*0.72,S,S*0.09);
  },1,1);
  glowTex=canvasTex(256,function(g,S){
    var gr=g.createRadialGradient(S/2,S/2,2,S/2,S/2,S/2);
    gr.addColorStop(0,"rgba(255,255,255,0.95)");gr.addColorStop(0.35,"rgba(255,255,255,0.4)");
    gr.addColorStop(1,"rgba(255,255,255,0)");
    g.fillStyle=gr;g.fillRect(0,0,S,S);
  },1,1);
  shadowTex=canvasTex(256,function(g,S){
    var gr=g.createRadialGradient(S/2,S/2,4,S/2,S/2,S/2);
    gr.addColorStop(0,"rgba(8,32,20,0.62)");gr.addColorStop(0.55,"rgba(8,32,20,0.42)");
    gr.addColorStop(0.82,"rgba(8,32,20,0.16)");gr.addColorStop(1,"rgba(8,32,20,0)");
    g.fillStyle=gr;g.fillRect(0,0,S,S);
  },1,1);
  smokeTex=canvasTex(256,function(g,S){
    for(var i=0;i<9;i++){
      var x=S/2+(Math.random()-0.5)*36,y=S/2+(Math.random()-0.5)*36,r=18+Math.random()*22;
      var gr=g.createRadialGradient(x,y,2,x,y,r);
      gr.addColorStop(0,"rgba(255,255,255,0.55)");gr.addColorStop(1,"rgba(255,255,255,0)");
      g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();
    }
  },1,1);
  waterfallTex=canvasTex(256,function(g,S){
    g.clearRect(0,0,S,S);
    for(var i=0;i<34;i++){
      var x=Math.random()*S,w=3+Math.random()*6;
      var gr=g.createLinearGradient(0,0,0,S);
      gr.addColorStop(0,"rgba(190,245,255,0.18)");gr.addColorStop(0.5,"rgba(235,252,255,0.9)");
      gr.addColorStop(1,"rgba(160,230,250,0.3)");
      g.fillStyle=gr;g.fillRect(x,0,w,S);
    }
  },1,2);
}

var WOOD_HEX={0x8a5a33:1,0x6b4a2f:1,0xb08968:1}, BARK_HEX={0x7a4a2b:1},
    STONE_HEX={0x8a76b8:1,0x9a86b8:1,0x7a5fa8:1,0x5c4a86:1,0x6e5488:1,0x59406f:1,0xcbb8e8:1,0xd9c6ff:1,0xe8d8ae:1,0xf3d9ec:1,0xf0c8b8:1,0x6e6480:1,0x59506e:1,0x4a3a6b:1,0x3a2a5e:1,0x2a1c40:1,
      0xbcaee4:1,0x8a76c0:1,0xd9f2ec:1,0xe8d9f7:1,0xf7d9e8:1,0xd9ecf7:1,0x2a7a8f:1,0x5a7ab8:1,0x8a5a7a:1,0x6e4460:1,0x3a5a8f:1,0x2a4a7a:1,0x19a79b:1,0x14665c:1,0x8a6a9e:1,0x8465a5:1,0x9a7ab5:1,0xa68fd0:1,0xb89ad4:1},
    BRICK_HEX={0xa68fd0:1}, PLASTER_HEX={0xf0dcc0:1,0xc96f4a:1,0xffffff:1,0xf7f3ea:1},
    GOLD_HEX={0xffc21c:1,0xffd76e:1,0xd9a441:1,0xffd21c:1},
    BLOSSOM_HEX={0xffa8c8:1,0xff8fb8:1,0xffc2da:1},
    LIQUID_HEX={0xff4fa3:1,0xff7ac0:1,0xff8fd0:1,0xff6fae:1},
    METAL_HEX={0x33334d:1,0x9aa4b8:1,0xc8d2e4:1,0xdfe6f2:1,0xe8eef8:1,0x7a6a9e:1,0x8a7ab0:1,0x6e5a92:1};
function textureKind(mesh,hex){
  if(!mesh.material.isMeshStandardMaterial)return null;
  if(mesh.material.map||mesh.material.transparent)return null;
  if(hex===0xffe9a8)return "window";
  if(hex===0x4a3220)return "door";
  var geo=mesh.geometry.type;
  if(BLOSSOM_HEX[hex]&&geo==="SphereGeometry")return "blossom";
  if(GOLD_HEX[hex])return "gold";
  if(LIQUID_HEX[hex]&&(geo==="SphereGeometry"||geo==="CylinderGeometry"))return "liquid";
  if(geo==="ConeGeometry"){
    if(mesh.material.emissive.getHex()!==0)return null;
    if(hex===0x19a79b||hex===0xff8a5c||hex===0x9b5de5)return "fabric";
    return "roof";
  }
  if(BARK_HEX[hex])return "bark";
  if(WOOD_HEX[hex])return "wood";
  if(BRICK_HEX[hex])return "brick";
  if(STONE_HEX[hex])return geo==="DodecahedronGeometry"?"rock":"stone";
  if(PLASTER_HEX[hex])return "plaster";
  if(hex===0x37b58a||hex===0x2fa67e||hex===0x35b57a||hex===0x4fbf72)return "grassPatch";
  if(METAL_HEX[hex])return geo==="DodecahedronGeometry"?"rock":"metal";
  if(geo==="DodecahedronGeometry")return "rock";
  if(geo==="BoxGeometry")return "plaster";
  if(geo==="CylinderGeometry")return "stone";
  return null;
}
function texturedMat(oldMat,kind){
  var hex=oldMat.color.getHex();
  var key=kind+"|"+hex+"|"+oldMat.emissive.getHex();
  if(texMatCache[key])return texMatCache[key];
  var m=new THREE.MeshStandardMaterial({
    map:TEXTURES[kind],
    color:(kind==="window"||kind==="door"||kind==="water")?0xffffff:hex,
    roughness:kind==="gold"?0.28:kind==="liquid"?0.16:kind==="metal"?0.38:kind==="window"?0.4:0.88,
    metalness:kind==="gold"?0.65:kind==="metal"?0.55:0,
    emissive:kind==="window"?0xffa63d:oldMat.emissive.getHex(),
    emissiveIntensity:kind==="window"?0.55:oldMat.emissiveIntensity,
    flatShading:true
  });
  if(kind==="window")m.emissiveMap=TEXTURES.window;
  if(kind==="stone"||kind==="brick"||kind==="wood"||kind==="roof"||kind==="bark"||kind==="rock"){
    m.bumpMap=TEXTURES[kind];m.bumpScale=0.05;
  }
  texMatCache[key]=m;
  return m;
}
function applyTextures(root){
  root.traverse(function(o){
    if(!o.isMesh||o.userData.noTex||!o.material||Array.isArray(o.material)||
       !o.material.isMeshStandardMaterial||!o.material.color||
       o.material.vertexColors)return; /* merged bucket mesh: colour is baked */
    var kind=textureKind(o,o.material.color.getHex());
    if(kind)o.material=texturedMat(o.material,kind);
  });
}
function glowSprite(color,scale,opacity){
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:color,transparent:true,
    opacity:opacity==null?0.55:opacity,depthWrite:false,blending:THREE.AdditiveBlending}));
  sp.scale.set(scale,scale,1);
  return sp;
}

var smoothCache={};
function smat(color,rough,emissive){
  var key=color+"|"+(rough||0.65)+"|"+(emissive||0);
  if(!smoothCache[key])smoothCache[key]=new THREE.MeshStandardMaterial({color:color,
    roughness:rough==null?0.65:rough,metalness:rough!=null&&rough<0.45?0.55:0,
    emissive:emissive||0x000000,emissiveIntensity:emissive?0.9:0,flatShading:false});
  return smoothCache[key];
}
var geoCache={};
function cachedGeo(key,make){if(!geoCache[key]){geoCache[key]=make();geoCache[key].userData.shared=true;}return geoCache[key];}
function box(parent,w,h,d,x,y,z,color,ry){
  var m=new THREE.Mesh(cachedGeo("b"+w+","+h+","+d,function(){return new THREE.BoxGeometry(w,h,d);}),mat(color));
  m.position.set(x,y,z); if(ry)m.rotation.y=ry;
  m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function cyl(parent,rt,rb,h,x,y,z,color,seg){
  var m=new THREE.Mesh(cachedGeo("c"+rt+","+rb+","+h+","+(seg||10),function(){return new THREE.CylinderGeometry(rt,rb,h,seg||10);}),mat(color));
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function cone(parent,r,h,x,y,z,color,seg){
  var m=new THREE.Mesh(cachedGeo("k"+r+","+h+","+(seg||10),function(){return new THREE.ConeGeometry(r,h,seg||10);}),mat(color));
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function sph(parent,r,x,y,z,color,sy){
  var m=new THREE.Mesh(cachedGeo("s"+r,function(){return new THREE.SphereGeometry(r,14,11);}),mat(color));
  m.position.set(x,y,z); if(sy)m.scale.y=sy;
  m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function crystal(parent,r,x,y,z,color){
  var m=new THREE.Mesh(new THREE.OctahedronGeometry(r),mat(color,0.18,0.15,color));
  m.position.set(x,y,z);m.scale.y=1.7;m.castShadow=true;parent.add(m);
  if(r>=0.3){var gl=glowSprite(color,r*5.2,0.5);gl.position.set(x,y,z);parent.add(gl);}
  return m;
}
function roof(parent,w,h,d,x,y,z,color){
  var m=new THREE.Mesh(new THREE.ConeGeometry(0.72,h,4),mat(color));
  m.scale.set(w,1,d); m.rotation.y=Math.PI/4; m.position.set(x,y,z);
  m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}

