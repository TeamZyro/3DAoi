/* Aoi Kingdom — FANTASY UI: shield home buttons, gift/mail top buttons,
   quest banner dressing, zoom/AUTO buttons removed. Loaded before boot. */
"use strict";
(function(){
  /* remove +/- and AUTO/theme side buttons (pinch + double-tap zoom remain) */
  var zb=document.getElementById("zoomBtns");
  if(zb)zb.remove();

  /* shield home buttons: big icon over label, like the reference */
  function dress(id,icon,label,smallHtml){
    var b=document.getElementById(id);if(!b)return;
    b.innerHTML='<span class="hbIcon">'+icon+'</span><span class="hbLabel">'+label+'</span>'+(smallHtml||"");
  }
  dress("attackBtn","⚔️","ATTACK");
  dress("buildBtn","🔨","BUILD");
  dress("armyBtn","🪖","ARMY",'<small id="armyCount">0 troops</small>');
  dress("moreBtn","☰","MORE");

  /* top-right gift / mail / settings octagons with red badges */
  var hud=document.getElementById("hudTop"),left=document.getElementById("leftHud");
  var settings=document.getElementById("settingsBtn");
  if(hud&&settings&&!document.getElementById("topRight")){
    var tr=document.createElement("div");tr.id="topRight";
    tr.innerHTML='<button id="giftBtn" aria-label="Daily rewards and bag">🎁<span class="badge" id="giftBadge" style="display:none">!</span></button>'+
      '<button id="mailBtn" aria-label="Battle log and defense">✉️<span class="badge" id="mailBadge" style="display:none">!</span></button>';
    left.appendChild(tr);
    tr.appendChild(settings);
    document.getElementById("giftBtn").addEventListener("click",function(){
      if(typeof SFX!=="undefined"&&SFX.tap)SFX.tap();
      if(typeof openInventory==="function")openInventory();
    });
    document.getElementById("mailBtn").addEventListener("click",function(){
      if(typeof SFX!=="undefined"&&SFX.tap)SFX.tap();
      if(typeof openBattleLog==="function")openBattleLog();
      else if(typeof openDefenseLog==="function")openDefenseLog();
    });
    /* badge mirrors the existing claim dot */
    setInterval(function(){
      var mw=document.getElementById("modalWrap"),cm=document.getElementById("coachMark");
      if(cm)cm.style.visibility=(mw&&getComputedStyle(mw).display!=="none")?"hidden":"visible";
      var dot=document.getElementById("claimDot");
      var show=dot&&dot.style.display!=="none"&&getComputedStyle(dot).display!=="none";
      var g=document.getElementById("giftBadge");if(g)g.style.display=show?"flex":"none";
    },1500);
  }

  /* quest banner: scroll icon + chevron */
  var toast=document.getElementById("toast");
  if(toast&&!toast.querySelector(".toastScroll")){
    var sc=document.createElement("span");sc.className="toastScroll";sc.textContent="📜";
    toast.insertBefore(sc,toast.firstChild);
    var ch=document.createElement("span");ch.className="toastChev";ch.textContent="›";
    toast.appendChild(ch);
  }
})();
