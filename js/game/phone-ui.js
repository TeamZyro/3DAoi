/* Aoi Kingdom — PHONE PORTRAIT final layer (360/390 first, PC second).
   Loads after fix-ui.js, before boot.js. Layout only, no gameplay change. */
"use strict";

/* Camera: fit island width in portrait by aspect (390x844 -> ~76). */
function phoneFitDist(base){
  var a=window.innerWidth/Math.max(1,window.innerHeight);
  if(a>=1)return base;
  return Math.max(56,Math.min(88,Math.round(35/a)));
}
homeDist=function(){return phoneFitDist(42);};
battleDist=function(){return phoneFitDist(46);};
if(typeof camTarget!=="undefined")camTarget.set(0,0,0);
if(typeof camDist!=="undefined")camDist=homeDist();
window.addEventListener("resize",function(){
  if(typeof mode!=="undefined"&&mode==="home"&&typeof camDist!=="undefined")
    camDist=Math.max(camDist,homeDist()*0.9);
});

/* MORE: pad every section to 4 equal tiles with invisible slots. */
var _openMorePhone=openMoreMenu;
openMoreMenu=function(){
  _openMorePhone();
  document.querySelectorAll(".moreGrid").forEach(function(g){
    var n=g.querySelectorAll(".moreItem").length;
    for(var i=n;i<4;i++){
      var s=document.createElement("span");s.className="moreItem moreEmpty";
      s.setAttribute("aria-hidden","true");g.appendChild(s);
    }
  });
};

/* ATTACK: bottom sheet anchored. */
var _openAttackPhone=openEnemySelect;
openEnemySelect=function(){
  _openAttackPhone();
  var w=$("modalWrap"),m=$("modal");
  if(w)w.classList.add("sheetWrap");
  if(m)m.classList.add("attackSheet");
};
/* clear sheet anchoring for other modals */
var _showModalPhone=showModal;
showModal=function(html,cls){
  var w=$("modalWrap");if(w)w.classList.remove("sheetWrap");
  _showModalPhone(html,cls);
  var m=$("modal");if(m)m.classList.remove("attackSheet");
};

/* BUILD: visible honest note + empty pane message.
   Keep sheet scroll across re-renders (buy/train taps rebuild the body). */
function _keepSheetScroll(fn){
  var sh=$("sheet"),top=sh?sh.scrollTop:0;
  fn();
  if(sh&&top)sh.scrollTop=top;
}
var _renderShopPhone=renderShop;
renderShop=function(){
  _keepSheetScroll(_renderShopPhone);
  var body=$("sheetBody");if(!body)return;
  document.querySelectorAll(".fixPane").forEach(function(p){
    if(p.style.display!=="none"&&!p.querySelector(".card")&&!p.querySelector(".paneEmpty")){
      var d=document.createElement("div");d.className="paneEmpty";
      d.textContent="Nothing to build here yet — upgrade your Crystal Core.";
      p.appendChild(d);
    }
  });
  if(!body.querySelector(".shopNote")){
    var note=document.createElement("p");note.className="shopNote";
    note.textContent="Prices are in Gold / Elixir / Dark Crystal. Locked buildings open when your Crystal Core levels up.";
    body.appendChild(note);
  }
};

/* ARMY: presets collapsed to one row, locked rows muted+collapsed. */
var _renderArmyPhone=renderArmy;
renderArmy=function(){
  _keepSheetScroll(_renderArmyPhone);
  var body=$("sheetBody");if(!body)return;
  var host=body.querySelector(".presetHost");
  if(host&&!host.querySelector(".presetToggle")){
    var rows=Array.prototype.slice.call(host.querySelectorAll(".trainRow"));
    var wrap=document.createElement("div");wrap.className="presetRows";
    wrap.style.display="none";
    rows.forEach(function(r){wrap.appendChild(r);});
    var btn=document.createElement("button");btn.className="presetToggle";
    btn.textContent="⚡ Quick Train presets ▾";
    btn.addEventListener("click",function(){
      var open=wrap.style.display==="none";
      wrap.style.display=open?"block":"none";
      btn.textContent="⚡ Quick Train presets "+(open?"▴":"▾");SFX.tap();
    });
    host.appendChild(btn);host.appendChild(wrap);
  }
  /* collapse locked/disabled rows behind one toggle per pane */
  body.querySelectorAll(".fixPane").forEach(function(pane){
    var locked=Array.prototype.slice.call(pane.querySelectorAll(".trainRow.locked"));
    if(locked.length<2||pane.querySelector(".lockedToggle"))return;
    var wrap=document.createElement("div");wrap.className="lockedRows";
    wrap.style.display="none";
    locked.forEach(function(r){wrap.appendChild(r);});
    var btn=document.createElement("button");btn.className="lockedToggle";
    btn.textContent="🔒 Locked ("+locked.length+") — tap to show";
    btn.addEventListener("click",function(){
      var open=wrap.style.display==="none";
      wrap.style.display=open?"block":"none";
      btn.textContent="🔒 Locked ("+locked.length+") — tap to "+(open?"hide":"show");
      SFX.tap();
    });
    pane.appendChild(btn);pane.appendChild(wrap);
  });
};

/* Profile: scroll fade hint, bigger pencil, fix contradictory lock text. */
var _openProfilePhone=openProfile;
openProfile=function(){
  _openProfilePhone();
  var m=$("modal");if(!m)return;
  m.classList.add("phoneProfile");
  if(!m.querySelector(".scrollFade")){
    var f=document.createElement("div");f.className="scrollFade";m.appendChild(f);
  }
  m.querySelectorAll("*").forEach(function(el){
    if(el.children.length===0&&/Lab Locked/.test(el.textContent))
      el.textContent=el.textContent.replace("Lab Locked","Upgrade Lab");
  });
};

window.AoiPhone={phoneFitDist:phoneFitDist,homeDist:homeDist};
